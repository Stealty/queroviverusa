import { createClient } from '@/lib/supabase/browser';
import type { Lead, DashboardStats } from '@/types';

const supabase = createClient();

export async function getLeads(filters?: {
  temperature?: string;
  status?: string;
  priority?: string;
  search?: string;
}): Promise<Lead[]> {
  let query = supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false });

  if (filters?.temperature) {
    query = query.eq('temperature', filters.temperature);
  }
  if (filters?.status) {
    query = query.eq('status', filters.status);
  }
  if (filters?.priority) {
    query = query.eq('priority_flag', filters.priority);
  }
  if (filters?.search) {
    query = query.or(
      `lead_name.ilike.%${filters.search}%,lead_email.ilike.%${filters.search}%,lead_phone.ilike.%${filters.search}%`
    );
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Lead[];
}

export async function getLeadById(id: string): Promise<Lead | null> {
  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .eq('id', id)
    .single();
  if (error) return null;
  return data as Lead;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const { data, error } = await supabase.from('leads').select('*');
  if (error) throw error;

  const leads = (data ?? []) as Lead[];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const scores = leads.map((l) => l.score ?? 0).filter((s) => s > 0);

  return {
    total: leads.length,
    hot: leads.filter((l) => l.temperature === 'hot').length,
    warm: leads.filter((l) => l.temperature === 'warm').length,
    cold: leads.filter((l) => l.temperature === 'cold').length,
    converted: leads.filter((l) => l.converted === true).length,
    avgScore: scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
    newToday: leads.filter((l) => l.created_at && new Date(l.created_at) >= today).length,
    urgentContact: leads.filter((l) => l.priority_flag === 'URGENT_CONTACT').length,
  };
}

export async function getLeadsByStatus() {
  const { data } = await supabase.from('leads').select('status');
  const counts: Record<string, number> = {};
  (data ?? []).forEach((l: { status: string | null }) => {
    const s = l.status ?? 'unknown';
    counts[s] = (counts[s] ?? 0) + 1;
  });
  return counts;
}

export async function getLeadsByTemperature() {
  const { data } = await supabase.from('leads').select('temperature');
  const counts: Record<string, number> = { hot: 0, warm: 0, cold: 0 };
  (data ?? []).forEach((l: { temperature: string | null }) => {
    if (l.temperature) counts[l.temperature] = (counts[l.temperature] ?? 0) + 1;
  });
  return counts;
}

export async function getLeadsByPriority() {
  const { data } = await supabase.from('leads').select('priority_flag');
  const counts: Record<string, number> = {};
  (data ?? []).forEach((l: { priority_flag: string | null }) => {
    const f = l.priority_flag ?? 'none';
    counts[f] = (counts[f] ?? 0) + 1;
  });
  return counts;
}

export async function getRecentLeads(limit = 10): Promise<Lead[]> {
  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as Lead[];
}
