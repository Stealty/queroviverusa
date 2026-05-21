'use server';

import { createClient } from '@/lib/supabase/server';

export interface SubmitLeadInput {
  agent_code: string | null;
  property_url?: string | null;
  lead_name?: string | null;
  lead_email?: string | null;
  lead_phone?: string | null;
  answers: Record<string, string>;
  score: number;
  qualified: boolean;
  form_config_id: string;
  locale?: string;
  user_agent?: string | null;
  referrer?: string | null;
}

export interface SubmitLeadResult {
  success: boolean;
  error?: string;
}

/**
 * Insere um lead público.
 * Usa o cliente SSR anônimo — a policy "Public inserts leads" permite INSERT.
 * Não chamamos .select() de volta porque a policy de SELECT é restrita a agents
 * autenticados; pedir a linha de volta dispararia RLS e quebraria o request.
 */
export async function submitLeadAction(input: SubmitLeadInput): Promise<SubmitLeadResult> {
  try {
    const supabase = await createClient();

    const normalizedCode = input.agent_code?.toUpperCase() ?? null;

    // Resolve agent_uuid via SELECT público (policy permite is_active = true)
    let agentUuid: string | null = null;
    if (normalizedCode) {
      const { data: agent } = await supabase
        .from('agents')
        .select('id')
        .eq('agent_code', normalizedCode)
        .eq('is_active', true)
        .maybeSingle();
      agentUuid = agent?.id ?? null;
    }

    const { error } = await supabase.from('lead_submissions').insert({
      agent_id: normalizedCode ?? 'unknown',
      agent_uuid: agentUuid,
      property_url: input.property_url ?? null,
      lead_name: input.lead_name ?? null,
      lead_email: input.lead_email ?? null,
      lead_phone: input.lead_phone ?? null,
      answers: input.answers,
      score: input.score,
      qualified: input.qualified,
      form_config_id: input.form_config_id,
      locale: input.locale ?? 'pt-BR',
      user_agent: input.user_agent ?? null,
      referrer: input.referrer ?? null,
      status: 'new',
    });

    if (error) {
      console.error('submitLeadAction insert error', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('submitLeadAction unexpected error', err);
    return { success: false, error: (err as Error).message };
  }
}
