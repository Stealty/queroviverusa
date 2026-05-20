'use server';

import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Não autenticado');

  const { data: agent } = await supabase
    .from('agents')
    .select('role')
    .eq('auth_user_id', user.id)
    .single();

  if (!agent || agent.role !== 'admin') throw new Error('Acesso negado: somente admins');
  return { supabase, userId: user.id };
}

export async function createAgentAction(data: {
  full_name: string;
  email: string;
  password: string;
  agent_code: string;
  company?: string;
  phone?: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const { supabase } = await requireAdmin();
    const admin = createAdminClient();

    const { data: authData, error: authError } = await admin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
    });

    if (authError) return { success: false, error: authError.message };

    const { error: agentError } = await supabase.from('agents').insert({
      auth_user_id: authData.user.id,
      full_name: data.full_name,
      email: data.email,
      agent_code: data.agent_code.toUpperCase(),
      company: data.company ?? null,
      phone: data.phone ?? null,
      role: 'agent',
      is_active: true,
    });

    if (agentError) {
      await admin.auth.admin.deleteUser(authData.user.id);
      return { success: false, error: agentError.message };
    }

    return { success: true };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

export async function updateAgentPasswordAction(
  agentId: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { supabase } = await requireAdmin();
    const admin = createAdminClient();

    const { data: agent } = await supabase
      .from('agents')
      .select('auth_user_id')
      .eq('id', agentId)
      .single();

    if (!agent?.auth_user_id) return { success: false, error: 'Agente não encontrado' };

    const { error } = await admin.auth.admin.updateUserById(agent.auth_user_id, {
      password: newPassword,
    });

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

export async function deleteAgentAction(
  agentId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { supabase } = await requireAdmin();
    const admin = createAdminClient();

    const { data: agent } = await supabase
      .from('agents')
      .select('auth_user_id')
      .eq('id', agentId)
      .single();

    const { error: dbError } = await supabase.from('agents').delete().eq('id', agentId);
    if (dbError) return { success: false, error: dbError.message };

    if (agent?.auth_user_id) {
      await admin.auth.admin.deleteUser(agent.auth_user_id);
    }

    return { success: true };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}
