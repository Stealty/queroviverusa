import { createClient } from '@/lib/supabase/browser';
import type { LeadSubmission, LeadStatus, DashboardStats } from '@/types';

function getClient() {
  return createClient();
}

export async function getSubmissions(filters?: {
  agentId?: string;
  status?: LeadStatus;
  qualified?: boolean;
  search?: string;
}): Promise<LeadSubmission[]> {
  const supabase = getClient();
  let query = supabase
    .from('lead_submissions')
    .select('*')
    .order('created_at', { ascending: false });

  if (filters?.agentId) query = query.eq('agent_id', filters.agentId);
  if (filters?.status) query = query.eq('status', filters.status);
  if (filters?.qualified !== undefined) query = query.eq('qualified', filters.qualified);
  if (filters?.search) {
    query = query.or(
      `lead_name.ilike.%${filters.search}%,lead_email.ilike.%${filters.search}%,lead_phone.ilike.%${filters.search}%`
    );
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as LeadSubmission[];
}

export async function getSubmissionById(id: string): Promise<LeadSubmission | null> {
  const supabase = getClient();
  const { data, error } = await supabase
    .from('lead_submissions')
    .select('*, agent:agents!lead_submissions_agent_uuid_fkey(*)')
    .eq('id', id)
    .single();
  if (error) return null;
  return data as LeadSubmission;
}

export async function updateSubmissionStatus(
  id: string,
  status: LeadStatus,
  notes?: string
): Promise<void> {
  const supabase = getClient();
  const update: Partial<LeadSubmission> & { updated_at: string } = {
    status,
    updated_at: new Date().toISOString(),
  };
  if (notes !== undefined) update.notes = notes;

  const { error } = await supabase
    .from('lead_submissions')
    .update(update)
    .eq('id', id);
  if (error) throw error;
}

export async function getDashboardStats(agentId?: string): Promise<DashboardStats> {
  const supabase = getClient();
  let query = supabase.from('lead_submissions').select('score, qualified, status, created_at');
  if (agentId) query = query.eq('agent_id', agentId);

  const { data, error } = await query;
  if (error) throw error;

  const rows = data ?? [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const scores = rows.map((r) => r.score ?? 0).filter((s) => s > 0);

  return {
    total: rows.length,
    qualified: rows.filter((r) => r.qualified === true).length,
    disqualified: rows.filter((r) => r.qualified === false).length,
    avgScore: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
    newToday: rows.filter((r) => r.created_at && new Date(r.created_at) >= today).length,
    contacted: rows.filter((r) => r.status === 'contacted').length,
    converted: rows.filter((r) => r.status === 'converted').length,
  };
}

export async function getRecentSubmissions(
  limit = 10,
  agentId?: string
): Promise<LeadSubmission[]> {
  const supabase = getClient();
  let query = supabase
    .from('lead_submissions')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (agentId) query = query.eq('agent_id', agentId);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as LeadSubmission[];
}

export async function getSubmissionsByStatus(agentId?: string) {
  const supabase = getClient();
  let query = supabase.from('lead_submissions').select('status');
  if (agentId) query = query.eq('agent_id', agentId);
  const { data } = await query;
  const counts: Record<string, number> = {};
  (data ?? []).forEach((r: { status: string }) => {
    counts[r.status] = (counts[r.status] ?? 0) + 1;
  });
  return counts;
}

export async function getSubmissionsByAgent(): Promise<{ agent_id: string; count: number }[]> {
  const supabase = getClient();
  const { data } = await supabase.from('lead_submissions').select('agent_id');
  const map: Record<string, number> = {};
  (data ?? []).forEach((r: { agent_id: string }) => {
    map[r.agent_id] = (map[r.agent_id] ?? 0) + 1;
  });
  return Object.entries(map).map(([agent_id, count]) => ({ agent_id, count }));
}

export async function insertSubmission(payload: {
  agent_id: string;
  agent_uuid?: string;
  property_url?: string;
  lead_name?: string;
  lead_email?: string;
  lead_phone?: string;
  answers: Record<string, string>;
  score: number;
  qualified: boolean;
  form_config_id?: string;
  locale?: string;
  user_agent?: string;
  referrer?: string;
}): Promise<LeadSubmission> {
  const supabase = getClient();
  const { data, error } = await supabase
    .from('lead_submissions')
    .insert({
      ...payload,
      status: 'new',
      created_at: new Date().toISOString(),
    })
    .select()
    .single();
  if (error) throw error;
  return data as LeadSubmission;
}
