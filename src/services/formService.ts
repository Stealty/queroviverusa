import { createClient } from '@/lib/supabase/browser';
import type { FormConfig, FormQuestion, FormOption } from '@/types';

function getClient() {
  return createClient();
}

export async function getActiveFormConfig(): Promise<FormConfig | null> {
  const supabase = getClient();
  const { data, error } = await supabase
    .from('form_configs')
    .select('*, questions:form_questions(*)')
    .eq('is_active', true)
    .order('order_index', { referencedTable: 'form_questions', ascending: true })
    .single();
  if (error) return null;
  if (!data) return null;
  const config = data as FormConfig & { questions: FormQuestion[] };
  config.questions = (config.questions ?? []).sort((a, b) => a.order_index - b.order_index);
  return config;
}

export async function getAllFormConfigs(): Promise<FormConfig[]> {
  const supabase = getClient();
  const { data, error } = await supabase
    .from('form_configs')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as FormConfig[];
}

export async function getFormConfigById(id: string): Promise<FormConfig | null> {
  const supabase = getClient();
  const { data, error } = await supabase
    .from('form_configs')
    .select('*, questions:form_questions(*)')
    .eq('id', id)
    .single();
  if (error) return null;
  const config = data as FormConfig & { questions: FormQuestion[] };
  config.questions = (config.questions ?? []).sort((a, b) => a.order_index - b.order_index);
  return config;
}

export async function updateFormConfig(
  id: string,
  updates: Partial<FormConfig>
): Promise<void> {
  const supabase = getClient();
  const { error } = await supabase
    .from('form_configs')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}

export async function setActiveFormConfig(id: string): Promise<void> {
  const supabase = getClient();
  // Deactivate all
  await supabase.from('form_configs').update({ is_active: false }).neq('id', '');
  // Activate target
  const { error } = await supabase
    .from('form_configs')
    .update({ is_active: true })
    .eq('id', id);
  if (error) throw error;
}

export async function upsertQuestion(question: Partial<FormQuestion> & {
  form_config_id: string;
  question_key: string;
  question_text: string;
  order_index: number;
}): Promise<FormQuestion> {
  const supabase = getClient();
  const payload = {
    ...question,
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await supabase
    .from('form_questions')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single();
  if (error) throw error;
  return data as FormQuestion;
}

export async function deleteQuestion(id: string): Promise<void> {
  const supabase = getClient();
  const { error } = await supabase.from('form_questions').delete().eq('id', id);
  if (error) throw error;
}

export async function reorderQuestions(
  formConfigId: string,
  orderedIds: string[]
): Promise<void> {
  const supabase = getClient();
  const updates = orderedIds.map((id, index) => ({
    id,
    form_config_id: formConfigId,
    order_index: index,
    updated_at: new Date().toISOString(),
  }));

  for (const u of updates) {
    await supabase.from('form_questions').update({ order_index: u.order_index }).eq('id', u.id);
  }
}

export function buildEmptyOption(): FormOption {
  return { value: '', label: '', score: 0, next_question_key: null, emoji: '' };
}

export function buildEmptyQuestion(formConfigId: string, orderIndex: number): Partial<FormQuestion> {
  return {
    form_config_id: formConfigId,
    question_key: `question_${Date.now()}`,
    question_text: '',
    question_subtext: null,
    question_type: 'single_choice',
    is_required: true,
    order_index: orderIndex,
    options: [],
  };
}
