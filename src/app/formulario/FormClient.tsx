'use client';

import React, { useState, useCallback, useMemo } from 'react';
import type {
  FormConfig,
  FormQuestion,
  FormOption,
  AgentProfile,
  FeedbackType,
} from '@/types';
import { submitLeadAction } from './actions';

// ─── Types ───────────────────────────────────────────────────────────────────

type Step = 'welcome' | 'contact' | 'question' | 'feedback' | 'result';

interface ContactInfo {
  name: string;
  email: string;
  phone: string;
}

interface Props {
  formConfig: FormConfig;
  agent: AgentProfile | null;
  agentCode: string | null;
  propertyUrl: string | null;
}

// ─── Scoring helpers ─────────────────────────────────────────────────────────

function calcNormalizedScore(
  answers: Record<string, string>,
  answeredKeys: string[],
  questions: FormQuestion[]
): number {
  let raw = 0;
  let max = 0;

  answeredKeys.forEach((key) => {
    const q = questions.find((q) => q.question_key === key);
    if (!q || q.options.length === 0) return;
    const maxOptionScore = Math.max(...q.options.map((o) => o.score));
    max += maxOptionScore;
    const selected = q.options.find((o) => o.value === answers[key]);
    raw += selected?.score ?? 0;
  });

  return max > 0 ? Math.round((raw / max) * 100) : 0;
}

function getNextQuestionKey(
  currentKey: string,
  selectedValue: string,
  sortedQuestions: FormQuestion[]
): string | null {
  const current = sortedQuestions.find((q) => q.question_key === currentKey);
  if (!current) return null;

  const selected = current.options.find((o) => o.value === selectedValue);
  if (selected?.next_question_key) return selected.next_question_key;

  const idx = sortedQuestions.findIndex((q) => q.question_key === currentKey);
  return sortedQuestions[idx + 1]?.question_key ?? null;
}

function hasFeedback(option: FormOption | undefined): boolean {
  if (!option) return false;
  return Boolean(option.feedback_type && (option.feedback_message?.trim() || option.feedback_title?.trim()));
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function ProgressBar({ current, total }: { current: number; total: number }) {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;
  return (
    <div style={{ marginBottom: '2rem' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '6px',
          fontSize: '0.78rem',
          color: '#64748b',
        }}
      >
        <span>Pergunta {current} de {total}</span>
        <span>{pct}% concluído</span>
      </div>
      <div
        style={{
          height: 6,
          borderRadius: 99,
          backgroundColor: '#e2e8f0',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${pct}%`,
            background: 'linear-gradient(90deg, #2563eb, #3b82f6)',
            borderRadius: 99,
            transition: 'width 0.4s ease',
          }}
        />
      </div>
      <div style={{ display: 'flex', gap: 4, marginTop: '10px' }}>
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 4,
              borderRadius: 99,
              backgroundColor: i < current ? '#2563eb' : '#e2e8f0',
              transition: 'background-color 0.3s ease',
            }}
          />
        ))}
      </div>
    </div>
  );
}

function OptionButton({
  option,
  selected,
  onClick,
}: {
  option: FormOption;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        width: '100%',
        padding: '1rem 1.25rem',
        marginBottom: '0.625rem',
        borderRadius: '12px',
        border: `2px solid ${selected ? '#2563eb' : '#e2e8f0'}`,
        backgroundColor: selected ? '#eff6ff' : '#ffffff',
        color: selected ? '#1e40af' : '#1e293b',
        cursor: 'pointer',
        textAlign: 'left',
        fontSize: '0.95rem',
        fontWeight: selected ? 600 : 400,
        transition: 'all 0.15s ease',
        outline: 'none',
      }}
      onMouseEnter={(e) => {
        if (!selected) {
          (e.currentTarget as HTMLButtonElement).style.borderColor = '#93c5fd';
          (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#f8faff';
        }
      }}
      onMouseLeave={(e) => {
        if (!selected) {
          (e.currentTarget as HTMLButtonElement).style.borderColor = '#e2e8f0';
          (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#ffffff';
        }
      }}
    >
      {option.emoji && (
        <span style={{ fontSize: '1.25rem', flexShrink: 0 }}>{option.emoji}</span>
      )}
      <span style={{ flex: 1 }}>{option.label}</span>
      {selected && (
        <span style={{ color: '#2563eb', flexShrink: 0, fontSize: '1.1rem' }}>✓</span>
      )}
    </button>
  );
}

// ─── Steps ───────────────────────────────────────────────────────────────────

function WelcomeStep({
  formConfig,
  agent,
  propertyUrl,
  onStart,
}: {
  formConfig: FormConfig;
  agent: AgentProfile | null;
  propertyUrl: string | null;
  onStart: () => void;
}) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '3.5rem', marginBottom: '1.5rem' }}>🇺🇸</div>
      <h1
        style={{
          fontSize: 'clamp(1.6rem, 4vw, 2.2rem)',
          fontWeight: 700,
          color: '#0f172a',
          marginBottom: '1rem',
          lineHeight: 1.25,
        }}
      >
        Descubra se você está pronto para seu imóvel nos EUA
      </h1>
      <p style={{ color: '#64748b', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '2rem' }}>
        Responda algumas perguntas rápidas e receba uma análise personalizada da sua qualificação para financiamento imobiliário americano.
      </p>

      {(agent || propertyUrl) && (
        <div
          style={{
            backgroundColor: '#f8faff',
            border: '1px solid #dbeafe',
            borderRadius: '12px',
            padding: '1rem 1.25rem',
            marginBottom: '2rem',
            textAlign: 'left',
          }}
        >
          {agent && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: propertyUrl ? '0.625rem' : 0 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  flexShrink: 0,
                }}
              >
                {agent.full_name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Seu agente</div>
                <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.95rem' }}>
                  {agent.full_name}
                  {agent.company && <span style={{ color: '#64748b', fontWeight: 400 }}> · {agent.company}</span>}
                </div>
              </div>
            </div>
          )}
          {propertyUrl && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
              <span>🏠</span>
              <a
                href={propertyUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#2563eb', wordBreak: 'break-all', textDecoration: 'none' }}
              >
                Ver imóvel de interesse
              </a>
            </div>
          )}
        </div>
      )}

      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '2rem',
          marginBottom: '2rem',
          flexWrap: 'wrap',
        }}
      >
        {[
          { icon: '⏱️', text: '~5 minutos' },
          { icon: '❓', text: `${formConfig.questions?.length ?? 10} perguntas` },
          { icon: '🆓', text: 'Gratuito' },
        ].map((item) => (
          <div key={item.text} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#64748b', fontSize: '0.88rem' }}>
            <span>{item.icon}</span>
            <span>{item.text}</span>
          </div>
        ))}
      </div>

      <button
        onClick={onStart}
        style={{
          padding: '0.875rem 2.5rem',
          fontSize: '1.05rem',
          fontWeight: 600,
          color: '#ffffff',
          background: 'linear-gradient(135deg, #1d4ed8, #2563eb)',
          border: 'none',
          borderRadius: '12px',
          cursor: 'pointer',
          width: '100%',
          maxWidth: '320px',
          transition: 'transform 0.15s, box-shadow 0.15s',
          boxShadow: '0 4px 14px rgba(37,99,235,0.35)',
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)';
          (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 6px 20px rgba(37,99,235,0.45)';
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)';
          (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 4px 14px rgba(37,99,235,0.35)';
        }}
      >
        Iniciar avaliação →
      </button>
    </div>
  );
}

function ContactStep({
  contact,
  onChange,
  onSubmit,
  onBack,
}: {
  contact: ContactInfo;
  onChange: (field: keyof ContactInfo, value: string) => void;
  onSubmit: () => void;
  onBack: () => void;
}) {
  const isValid = contact.name.trim().length > 1 && contact.phone.trim().length > 5;

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.75rem 1rem',
    fontSize: '1rem',
    border: '2px solid #e2e8f0',
    borderRadius: '10px',
    outline: 'none',
    backgroundColor: '#ffffff',
    color: '#0f172a',
    boxSizing: 'border-box',
    transition: 'border-color 0.15s',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.88rem',
    fontWeight: 600,
    color: '#374151',
    marginBottom: '0.375rem',
  };

  return (
    <div>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem' }}>
        Antes de começar, nos diga quem você é
      </h2>
      <p style={{ color: '#64748b', marginBottom: '1.75rem', fontSize: '0.95rem' }}>
        Suas informações são usadas apenas para entrarmos em contato com você.
      </p>

      <div style={{ marginBottom: '1rem' }}>
        <label style={labelStyle}>Nome completo *</label>
        <input
          type="text"
          value={contact.name}
          onChange={(e) => onChange('name', e.target.value)}
          placeholder="João Silva"
          style={inputStyle}
          onFocus={(e) => (e.currentTarget.style.borderColor = '#2563eb')}
          onBlur={(e) => (e.currentTarget.style.borderColor = '#e2e8f0')}
        />
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <label style={labelStyle}>E-mail</label>
        <input
          type="email"
          value={contact.email}
          onChange={(e) => onChange('email', e.target.value)}
          placeholder="joao@email.com"
          style={inputStyle}
          onFocus={(e) => (e.currentTarget.style.borderColor = '#2563eb')}
          onBlur={(e) => (e.currentTarget.style.borderColor = '#e2e8f0')}
        />
      </div>

      <div style={{ marginBottom: '1.75rem' }}>
        <label style={labelStyle}>Telefone / WhatsApp *</label>
        <input
          type="tel"
          value={contact.phone}
          onChange={(e) => onChange('phone', e.target.value)}
          placeholder="+55 11 99999-9999"
          style={inputStyle}
          onFocus={(e) => (e.currentTarget.style.borderColor = '#2563eb')}
          onBlur={(e) => (e.currentTarget.style.borderColor = '#e2e8f0')}
        />
      </div>

      <button
        onClick={onSubmit}
        disabled={!isValid}
        style={{
          width: '100%',
          padding: '0.875rem',
          fontSize: '1rem',
          fontWeight: 600,
          color: '#ffffff',
          background: isValid ? 'linear-gradient(135deg, #1d4ed8, #2563eb)' : '#94a3b8',
          border: 'none',
          borderRadius: '12px',
          cursor: isValid ? 'pointer' : 'not-allowed',
          marginBottom: '0.75rem',
          transition: 'background 0.2s',
          boxShadow: isValid ? '0 4px 14px rgba(37,99,235,0.3)' : 'none',
        }}
      >
        Continuar →
      </button>

      <button
        onClick={onBack}
        style={{
          width: '100%',
          padding: '0.75rem',
          fontSize: '0.9rem',
          color: '#64748b',
          background: 'none',
          border: '2px solid #e2e8f0',
          borderRadius: '12px',
          cursor: 'pointer',
        }}
      >
        ← Voltar
      </button>
    </div>
  );
}

function QuestionStep({
  question,
  currentIndex,
  total,
  selectedValue,
  onSelect,
  onSubmit,
  onBack,
}: {
  question: FormQuestion;
  currentIndex: number;
  total: number;
  selectedValue: string | null;
  onSelect: (value: string) => void;
  onSubmit: () => void;
  onBack: () => void;
}) {
  const canSubmit = selectedValue !== null;

  return (
    <div>
      <ProgressBar current={currentIndex + 1} total={total} />

      <h2 style={{ fontSize: 'clamp(1.1rem, 3vw, 1.4rem)', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem', lineHeight: 1.3 }}>
        {question.question_text}
      </h2>
      {question.question_subtext && (
        <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
          {question.question_subtext}
        </p>
      )}

      <div style={{ marginBottom: '1.25rem' }}>
        {question.options.map((option) => (
          <OptionButton
            key={option.value}
            option={option}
            selected={selectedValue === option.value}
            onClick={() => onSelect(option.value)}
          />
        ))}
      </div>

      <button
        onClick={onSubmit}
        disabled={!canSubmit}
        style={{
          width: '100%',
          padding: '0.875rem',
          fontSize: '1rem',
          fontWeight: 600,
          color: '#ffffff',
          background: canSubmit ? 'linear-gradient(135deg, #1d4ed8, #2563eb)' : '#94a3b8',
          border: 'none',
          borderRadius: '12px',
          cursor: canSubmit ? 'pointer' : 'not-allowed',
          marginBottom: '0.75rem',
          transition: 'background 0.2s',
          boxShadow: canSubmit ? '0 4px 14px rgba(37,99,235,0.3)' : 'none',
        }}
      >
        Continuar →
      </button>

      <button
        onClick={onBack}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          padding: '0.5rem 0.75rem',
          fontSize: '0.875rem',
          color: '#64748b',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          borderRadius: '8px',
        }}
      >
        ← Pergunta anterior
      </button>
    </div>
  );
}

const FEEDBACK_THEME: Record<FeedbackType, {
  bg: string;
  border: string;
  accent: string;
  icon: string;
  defaultTitle: string;
}> = {
  success: {
    bg: '#f0fdf4',
    border: '#bbf7d0',
    accent: '#16a34a',
    icon: '🎉',
    defaultTitle: 'Parabéns!',
  },
  warning: {
    bg: '#fffbeb',
    border: '#fde68a',
    accent: '#d97706',
    icon: '⚠️',
    defaultTitle: 'Atenção',
  },
  error: {
    bg: '#fef2f2',
    border: '#fecaca',
    accent: '#dc2626',
    icon: '❗',
    defaultTitle: 'Precisa de atenção',
  },
};

function FeedbackStep({
  option,
  onSubmit,
  onBack,
}: {
  option: FormOption;
  onSubmit: () => void;
  onBack: () => void;
}) {
  const type = (option.feedback_type ?? 'success') as FeedbackType;
  const theme = FEEDBACK_THEME[type];
  const title = option.feedback_title?.trim() || theme.defaultTitle;
  const message = option.feedback_message ?? '';

  return (
    <div>
      <div
        style={{
          backgroundColor: theme.bg,
          border: `2px solid ${theme.border}`,
          borderRadius: '16px',
          padding: '1.75rem 1.5rem',
          marginBottom: '1.5rem',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>{theme.icon}</div>
        <h3
          style={{
            color: theme.accent,
            fontWeight: 700,
            fontSize: '1.25rem',
            marginBottom: '0.5rem',
          }}
        >
          {title}
        </h3>
        {message && (
          <p style={{ color: '#334155', fontSize: '0.97rem', lineHeight: 1.6 }}>
            {message}
          </p>
        )}
      </div>

      <button
        onClick={onSubmit}
        style={{
          width: '100%',
          padding: '0.875rem',
          fontSize: '1rem',
          fontWeight: 600,
          color: '#ffffff',
          background: 'linear-gradient(135deg, #1d4ed8, #2563eb)',
          border: 'none',
          borderRadius: '12px',
          cursor: 'pointer',
          marginBottom: '0.75rem',
          boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
        }}
      >
        Continuar →
      </button>

      <button
        onClick={onBack}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          padding: '0.5rem 0.75rem',
          fontSize: '0.875rem',
          color: '#64748b',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          borderRadius: '8px',
        }}
      >
        ← Pergunta anterior
      </button>
    </div>
  );
}

function ResultStep({
  formConfig,
  qualified,
  score,
  contact,
  agent,
  propertyUrl,
  onRetry,
}: {
  formConfig: FormConfig;
  qualified: boolean;
  score: number;
  contact: ContactInfo;
  agent: AgentProfile | null;
  propertyUrl: string | null;
  onRetry: () => void;
}) {
  const title = qualified ? formConfig.qualified_title : formConfig.disqualified_title;
  const message = qualified ? formConfig.qualified_message : formConfig.disqualified_message;
  const steps = qualified ? formConfig.qualified_next_steps : formConfig.disqualified_next_steps;
  const ctaLabel = qualified ? formConfig.qualified_cta_label : 'Quero saber mais';

  const agentContact = agent?.phone ?? agent?.email ?? null;

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>
        {qualified ? '🎉' : '📋'}
      </div>

      {contact.name && (
        <p style={{ color: '#64748b', fontSize: '0.95rem', marginBottom: '0.25rem' }}>
          Olá, <strong style={{ color: '#0f172a' }}>{contact.name.split(' ')[0]}</strong>!
        </p>
      )}

      <h2
        style={{
          fontSize: 'clamp(1.3rem, 4vw, 1.8rem)',
          fontWeight: 700,
          color: '#0f172a',
          marginBottom: '1rem',
          lineHeight: 1.25,
        }}
      >
        {title}
      </h2>

      <p style={{ color: '#64748b', fontSize: '0.97rem', lineHeight: 1.65, marginBottom: '1.5rem' }}>
        {message}
      </p>

      {/* Score bar */}
      <div
        style={{
          backgroundColor: '#f8faff',
          border: `1px solid ${qualified ? '#bbf7d0' : '#fde68a'}`,
          borderRadius: '14px',
          padding: '1.25rem',
          marginBottom: '1.5rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem', color: '#64748b' }}>
          <span>Seu score de qualificação</span>
          <span style={{ fontWeight: 700, color: qualified ? '#16a34a' : '#d97706', fontSize: '1rem' }}>
            {score}/100
          </span>
        </div>
        <div style={{ height: 10, borderRadius: 99, backgroundColor: '#e2e8f0', overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: `${score}%`,
              background: qualified
                ? 'linear-gradient(90deg, #16a34a, #22c55e)'
                : 'linear-gradient(90deg, #d97706, #f59e0b)',
              borderRadius: 99,
              transition: 'width 0.8s ease',
            }}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px', fontSize: '0.75rem', color: '#94a3b8' }}>
          <span>0</span>
          <span style={{ color: '#64748b' }}>
            Mínimo para qualificação: {formConfig.qualified_threshold}
          </span>
          <span>100</span>
        </div>
      </div>

      {/* Next steps */}
      {steps && steps.length > 0 && (
        <div style={{ textAlign: 'left', marginBottom: '1.5rem' }}>
          <p style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {qualified ? 'Próximos passos' : 'O que você pode fazer'}
          </p>
          {steps.map((step, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                gap: '0.75rem',
                marginBottom: '0.625rem',
                padding: '0.875rem',
                backgroundColor: '#f8faff',
                borderRadius: '10px',
                border: '1px solid #e0e7ff',
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: qualified ? 'linear-gradient(135deg, #16a34a, #22c55e)' : 'linear-gradient(135deg, #d97706, #f59e0b)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </div>
              <div>
                <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.9rem', marginBottom: '2px' }}>{step.title}</div>
                <div style={{ color: '#64748b', fontSize: '0.82rem' }}>{step.description}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {agentContact && (
        <a
          href={
            agent?.phone
              ? `https://wa.me/${agent.phone.replace(/\D/g, '')}?text=Olá! Acabei de preencher o formulário de qualificação.`
              : `mailto:${agent?.email}`
          }
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'block',
            padding: '0.875rem',
            fontSize: '1rem',
            fontWeight: 600,
            color: '#ffffff',
            background: qualified ? 'linear-gradient(135deg, #16a34a, #22c55e)' : 'linear-gradient(135deg, #1d4ed8, #2563eb)',
            border: 'none',
            borderRadius: '12px',
            cursor: 'pointer',
            marginBottom: '0.75rem',
            textDecoration: 'none',
            boxShadow: qualified ? '0 4px 14px rgba(22,163,74,0.35)' : '0 4px 14px rgba(37,99,235,0.35)',
          }}
        >
          {ctaLabel}
        </a>
      )}

      {propertyUrl && (
        <a
          href={propertyUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'block',
            padding: '0.75rem',
            fontSize: '0.9rem',
            color: '#2563eb',
            border: '2px solid #bfdbfe',
            borderRadius: '12px',
            textDecoration: 'none',
            marginBottom: '0.75rem',
            fontWeight: 500,
          }}
        >
          🏠 Ver o imóvel de interesse
        </a>
      )}

      <button
        onClick={onRetry}
        style={{
          padding: '0.5rem',
          fontSize: '0.82rem',
          color: '#94a3b8',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
        }}
      >
        Refazer avaliação
      </button>
    </div>
  );
}

// ─── Main FormClient ──────────────────────────────────────────────────────────

export function FormClient({ formConfig, agent, agentCode, propertyUrl }: Props) {
  const sortedQuestions = useMemo(() => formConfig.questions ?? [], [formConfig.questions]);

  const [step, setStep] = useState<Step>('welcome');
  const [contact, setContact] = useState<ContactInfo>({ name: '', email: '', phone: '' });
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [answeredKeys, setAnsweredKeys] = useState<string[]>([]);
  const [currentQuestionKey, setCurrentQuestionKey] = useState<string | null>(
    sortedQuestions[0]?.question_key ?? null
  );
  const [questionHistory, setQuestionHistory] = useState<string[]>([]);
  const [finalScore, setFinalScore] = useState(0);
  const [qualified, setQualified] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pendingFeedbackOption, setPendingFeedbackOption] = useState<FormOption | null>(null);

  const currentQuestion = sortedQuestions.find((q) => q.question_key === currentQuestionKey) ?? null;
  const currentIndex = sortedQuestions.findIndex((q) => q.question_key === currentQuestionKey);

  const handleContactChange = useCallback((field: keyof ContactInfo, value: string) => {
    setContact((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleSelectOption = useCallback(
    (value: string) => {
      if (!currentQuestionKey) return;
      setAnswers((prev) => ({ ...prev, [currentQuestionKey]: value }));
    },
    [currentQuestionKey]
  );

  const finishForm = useCallback(
    async (finalAnswers: Record<string, string>, finalKeys: string[]) => {
      const score = calcNormalizedScore(finalAnswers, finalKeys, sortedQuestions);
      const isQualified = score >= formConfig.qualified_threshold;
      setFinalScore(score);
      setQualified(isQualified);
      setStep('result');

      setSubmitting(true);
      setSubmitError(null);
      try {
        const result = await submitLeadAction({
          agent_code: agentCode,
          property_url: propertyUrl,
          lead_name: contact.name || null,
          lead_email: contact.email || null,
          lead_phone: contact.phone || null,
          answers: finalAnswers,
          score,
          qualified: isQualified,
          form_config_id: formConfig.id,
          locale: typeof navigator !== 'undefined' ? navigator.language : 'pt-BR',
          user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
          referrer: typeof document !== 'undefined' ? document.referrer || null : null,
        });
        if (!result.success) {
          setSubmitError(result.error ?? 'Não foi possível salvar sua resposta.');
        }
      } catch (err) {
        setSubmitError((err as Error).message);
      } finally {
        setSubmitting(false);
      }
    },
    [sortedQuestions, formConfig, agentCode, propertyUrl, contact]
  );

  const advanceToNextQuestion = useCallback(
    (fromKey: string, selectedValue: string) => {
      const nextKey = getNextQuestionKey(fromKey, selectedValue, sortedQuestions);
      const newAnsweredKeys = answeredKeys.includes(fromKey) ? answeredKeys : [...answeredKeys, fromKey];
      setAnsweredKeys(newAnsweredKeys);

      if (nextKey) {
        setQuestionHistory((prev) => [...prev, fromKey]);
        setCurrentQuestionKey(nextKey);
        setStep('question');
      } else {
        void finishForm(answers, newAnsweredKeys);
      }
    },
    [sortedQuestions, answeredKeys, answers, finishForm]
  );

  const handleQuestionSubmit = useCallback(() => {
    if (!currentQuestionKey || !currentQuestion) return;
    const selectedValue = answers[currentQuestionKey];
    if (!selectedValue) return;

    const selectedOption = currentQuestion.options.find((o) => o.value === selectedValue);
    if (hasFeedback(selectedOption)) {
      setPendingFeedbackOption(selectedOption!);
      setStep('feedback');
      return;
    }

    advanceToNextQuestion(currentQuestionKey, selectedValue);
  }, [currentQuestionKey, currentQuestion, answers, advanceToNextQuestion]);

  const handleFeedbackSubmit = useCallback(() => {
    if (!currentQuestionKey) return;
    const selectedValue = answers[currentQuestionKey];
    if (!selectedValue) return;
    setPendingFeedbackOption(null);
    advanceToNextQuestion(currentQuestionKey, selectedValue);
  }, [currentQuestionKey, answers, advanceToNextQuestion]);

  const handleBack = useCallback(() => {
    if (step === 'feedback') {
      setPendingFeedbackOption(null);
      setStep('question');
      return;
    }
    if (step === 'question') {
      if (questionHistory.length === 0) {
        setStep('contact');
      } else {
        const prev = questionHistory[questionHistory.length - 1];
        setQuestionHistory((h) => h.slice(0, -1));
        setCurrentQuestionKey(prev);
      }
    } else if (step === 'contact') {
      setStep('welcome');
    }
  }, [step, questionHistory]);

  const handleStartQuestions = useCallback(() => {
    setCurrentQuestionKey(sortedQuestions[0]?.question_key ?? null);
    setQuestionHistory([]);
    setStep('question');
  }, [sortedQuestions]);

  const handleReset = useCallback(() => {
    setStep('welcome');
    setContact({ name: '', email: '', phone: '' });
    setAnswers({});
    setAnsweredKeys([]);
    setCurrentQuestionKey(sortedQuestions[0]?.question_key ?? null);
    setQuestionHistory([]);
    setPendingFeedbackOption(null);
    setSubmitError(null);
  }, [sortedQuestions]);

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#f0f4ff',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '2rem 1rem',
        fontFamily: "'Inter', 'Roboto', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '520px',
          backgroundColor: '#ffffff',
          borderRadius: '20px',
          padding: 'clamp(1.5rem, 5vw, 2.5rem)',
          boxShadow: '0 8px 40px rgba(30,64,175,0.1), 0 2px 8px rgba(0,0,0,0.06)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '1.75rem',
            paddingBottom: '1.25rem',
            borderBottom: '1px solid #f1f5f9',
          }}
        >
          <span style={{ fontSize: '1.3rem' }}>🇺🇸</span>
          <span style={{ fontWeight: 700, color: '#1d4ed8', fontSize: '0.95rem' }}>
            Quero Viver USA
          </span>
          {submitting && (
            <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: '#94a3b8' }}>
              Salvando...
            </span>
          )}
          {submitError && !submitting && (
            <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: '#dc2626' }}>
              Erro ao salvar
            </span>
          )}
        </div>

        {step === 'welcome' && (
          <WelcomeStep
            formConfig={formConfig}
            agent={agent}
            propertyUrl={propertyUrl}
            onStart={() => setStep('contact')}
          />
        )}

        {step === 'contact' && (
          <ContactStep
            contact={contact}
            onChange={handleContactChange}
            onSubmit={handleStartQuestions}
            onBack={handleBack}
          />
        )}

        {step === 'question' && currentQuestion && (
          <QuestionStep
            question={currentQuestion}
            currentIndex={currentIndex}
            total={sortedQuestions.length}
            selectedValue={answers[currentQuestion.question_key] ?? null}
            onSelect={handleSelectOption}
            onSubmit={handleQuestionSubmit}
            onBack={handleBack}
          />
        )}

        {step === 'feedback' && pendingFeedbackOption && (
          <FeedbackStep
            option={pendingFeedbackOption}
            onSubmit={handleFeedbackSubmit}
            onBack={handleBack}
          />
        )}

        {step === 'result' && (
          <ResultStep
            formConfig={formConfig}
            qualified={qualified}
            score={finalScore}
            contact={contact}
            agent={agent}
            propertyUrl={propertyUrl}
            onRetry={handleReset}
          />
        )}
      </div>
    </div>
  );
}
