// ─── Auth / User ────────────────────────────────────────────────────────────

export type UserRole = 'admin' | 'agent';

export interface AgentProfile {
  id: string;
  agent_code: string;
  full_name: string;
  email: string;
  phone: string | null;
  company: string | null;
  license_number: string | null;
  bio: string | null;
  avatar_url: string | null;
  theme: string;
  custom_title: string | null;
  custom_subtitle: string | null;
  logo_url: string | null;
  primary_color: string | null;
  is_active: boolean;
  role: UserRole;
  auth_user_id: string | null;
  created_at: string;
  updated_at: string;
}

// ─── Form ────────────────────────────────────────────────────────────────────

export type FeedbackType = 'success' | 'warning' | 'error';

export interface FormOption {
  value: string;
  label: string;
  score: number;
  next_question_key: string | null;
  emoji?: string;
  feedback_type?: FeedbackType | null;
  feedback_title?: string | null;
  feedback_message?: string | null;
}

export type QuestionType = 'single_choice' | 'text_input' | 'number_input';

export interface FormQuestion {
  id: string;
  form_config_id: string;
  question_key: string;
  question_text: string;
  question_subtext: string | null;
  question_type: QuestionType;
  is_required: boolean;
  order_index: number;
  options: FormOption[];
  created_at: string;
  updated_at: string;
}

export interface NextStep {
  title: string;
  description: string;
}

export interface FormConfig {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  qualified_threshold: number;
  qualified_title: string;
  qualified_message: string;
  qualified_cta_label: string;
  qualified_next_steps: NextStep[];
  disqualified_title: string;
  disqualified_message: string;
  disqualified_next_steps: NextStep[];
  created_at: string;
  updated_at: string;
  questions?: FormQuestion[];
}

// ─── Lead ────────────────────────────────────────────────────────────────────

export type LeadStatus = 'new' | 'contacted' | 'converted' | 'lost';

export interface LeadSubmission {
  id: string;
  agent_id: string;
  agent_uuid: string | null;
  property_url: string | null;
  lead_name: string | null;
  lead_email: string | null;
  lead_phone: string | null;
  answers: Record<string, string>;
  score: number;
  locale: string;
  theme: string;
  user_agent: string | null;
  referrer: string | null;
  form_config_id: string | null;
  qualified: boolean | null;
  status: LeadStatus;
  notes: string | null;
  created_at: string;
  updated_at: string | null;
  agent?: AgentProfile;
}

// ─── Dashboard ───────────────────────────────────────────────────────────────

export interface DashboardStats {
  total: number;
  qualified: number;
  disqualified: number;
  avgScore: number;
  newToday: number;
  contacted: number;
  converted: number;
}
