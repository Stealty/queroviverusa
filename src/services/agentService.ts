import { createClient } from '@/lib/supabase/browser';
import type { AgentProfile } from '@/types';

function getClient() {
  return createClient();
}

export async function getAgents(): Promise<AgentProfile[]> {
  const supabase = getClient();
  const { data, error } = await supabase
    .from('agents')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as AgentProfile[];
}

export async function getAgentById(id: string): Promise<AgentProfile | null> {
  const supabase = getClient();
  const { data, error } = await supabase.from('agents').select('*').eq('id', id).single();
  if (error) return null;
  return data as AgentProfile;
}

export async function getAgentByCode(code: string): Promise<AgentProfile | null> {
  const supabase = getClient();
  const { data, error } = await supabase
    .from('agents')
    .select('*')
    .eq('agent_code', code)
    .eq('is_active', true)
    .single();
  if (error) return null;
  return data as AgentProfile;
}

export async function updateAgent(
  id: string,
  updates: Partial<AgentProfile>
): Promise<void> {
  const supabase = getClient();
  const { error } = await supabase
    .from('agents')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}

export async function toggleAgentStatus(id: string, isActive: boolean): Promise<void> {
  await updateAgent(id, { is_active: isActive });
}
