'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export interface SignInResult {
  error?: string;
}

/**
 * Server-side login. Writes session cookies directly to the response via
 * Set-Cookie — the most reliable pattern, no browser/document.cookie race.
 *
 * On success: revalidates and redirects to /dashboard (or `next` param).
 * On failure: returns `{ error }` so the form can display it.
 */
export async function signInAction(formData: FormData): Promise<SignInResult> {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const next = String(formData.get('next') ?? '/dashboard');

  if (!email || !password) {
    return { error: 'Informe e-mail e senha.' };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: 'E-mail ou senha incorretos.' };
  }

  // Make sure any cached RSC payload picks up the new auth state.
  revalidatePath('/', 'layout');
  redirect(next.startsWith('/') ? next : '/dashboard');
}

/**
 * Server-side logout. Clears the cookies via Set-Cookie and redirects.
 */
export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  // Local scope: revokes the cookies immediately without waiting on a
  // server-side revoke roundtrip. Users should never get stuck on logout.
  await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
  revalidatePath('/', 'layout');
  redirect('/auth/login');
}
