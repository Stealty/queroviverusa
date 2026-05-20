import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export default async function DashboardRootLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    redirect('/auth/login');
  }

  // Verify the user has an agent profile
  const { data: profile } = await supabase
    .from('agents')
    .select('id, role, is_active')
    .eq('auth_user_id', data.user.id)
    .single();

  if (!profile || !profile.is_active) {
    await supabase.auth.signOut();
    redirect('/auth/login');
  }

  return <>{children}</>;
}
