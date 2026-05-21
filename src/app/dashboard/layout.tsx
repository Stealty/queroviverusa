import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export default async function DashboardRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  // Middleware already redirects unauthenticated users away from /dashboard,
  // so getUser() should never return null here — but we keep the guard as
  // defense in depth and to satisfy TypeScript.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  // Verify the user still has an active agent profile. Anything weird here
  // (deactivated user, deleted row) → force a logout.
  const { data: profile } = await supabase
    .from('agents')
    .select('id, is_active')
    .eq('auth_user_id', user.id)
    .maybeSingle();

  if (!profile || !profile.is_active) {
    await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
    redirect('/auth/login');
  }

  return <>{children}</>;
}
