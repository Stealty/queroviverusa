import { createClient } from '@/lib/supabase/server';
import type { FormConfig, FormQuestion, AgentProfile } from '@/types';
import { FormClient } from './FormClient';

export const dynamic = 'force-dynamic';

export default async function FormularioPage({
  searchParams,
}: {
  searchParams: Promise<{ agent?: string; imovel?: string }>;
}) {
  const { agent: agentCode, imovel: propertyUrl } = await searchParams;
  const supabase = await createClient();

  const [{ data: rawConfig }, agentResult] = await Promise.all([
    supabase
      .from('form_configs')
      .select('*, questions:form_questions(*)')
      .eq('is_active', true)
      .maybeSingle(),
    agentCode
      ? supabase
          .from('agents')
          .select('*')
          .eq('agent_code', agentCode.toUpperCase())
          .eq('is_active', true)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const formConfig: FormConfig | null = rawConfig
    ? {
        ...(rawConfig as FormConfig),
        questions: ((rawConfig.questions ?? []) as FormQuestion[]).sort(
          (a, b) => a.order_index - b.order_index
        ),
      }
    : null;

  const agent = (agentResult.data as AgentProfile | null) ?? null;

  if (!formConfig) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#f0f4ff',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <p style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏗️</p>
          <h2 style={{ color: '#1e293b', marginBottom: '0.5rem' }}>Formulário em configuração</h2>
          <p style={{ color: '#64748b' }}>Entre em contato com o seu agente para mais informações.</p>
        </div>
      </div>
    );
  }

  return (
    <FormClient
      formConfig={formConfig}
      agent={agent}
      agentCode={agentCode ?? null}
      propertyUrl={propertyUrl ?? null}
    />
  );
}
