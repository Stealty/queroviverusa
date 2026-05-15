export type LeadTemperature = 'hot' | 'warm' | 'cold';
export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'qualified'
  | 'proposal'
  | 'converted'
  | 'lost'
  | 'archived';
export type LeadPriorityFlag =
  | 'URGENT_CONTACT'
  | 'NURTURE_SEQUENCE'
  | 'LONG_NURTURE';

export interface Lead {
  id: string;
  lead_name: string;
  lead_email: string | null;
  lead_phone: string | null;
  lead_source: string | null;
  lead_country: string | null;
  lead_message: string | null;
  lead_budget_raw: string | null;
  lead_timeline_raw: string | null;
  score: number | null;
  temperature: LeadTemperature | null;
  budget_detected: string | null;
  urgency: string | null;
  location_interest: string | null;
  investment_type: string | null;
  language: string | null;
  ai_summary: string | null;
  next_action: string | null;
  disqualification_reason: string | null;
  priority_flag: LeadPriorityFlag | null;
  status: LeadStatus | null;
  contacted: boolean | null;
  converted: boolean | null;
  notes: string | null;
  received_at: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface LeadMetric {
  id: number;
  lead_id: string | null;
  score: number | null;
  temperature: string | null;
  source: string | null;
  country: string | null;
  urgency: string | null;
  investment_type: string | null;
  language: string | null;
  priority_flag: string | null;
  created_at: string | null;
}

export interface LeadEvent {
  id: number;
  lead_id: string | null;
  event_type: string;
  old_value: string | null;
  new_value: string | null;
  notes: string | null;
  created_at: string | null;
}

export interface DashboardStats {
  total: number;
  hot: number;
  warm: number;
  cold: number;
  converted: number;
  avgScore: number;
  newToday: number;
  urgentContact: number;
}
