import type { LeadStatus, LeadTemperature, LeadPriorityFlag } from '@/types';

export function getTemperatureColor(temp: LeadTemperature | null): string {
  switch (temp) {
    case 'hot': return '#ef4444';
    case 'warm': return '#f59e0b';
    case 'cold': return '#3b82f6';
    default: return '#6b7280';
  }
}

export function getTemperatureLabel(temp: LeadTemperature | null): string {
  switch (temp) {
    case 'hot': return '🔥 Quente';
    case 'warm': return '🌡️ Morno';
    case 'cold': return '❄️ Frio';
    default: return 'N/A';
  }
}

export function getStatusColor(status: LeadStatus | null): string {
  switch (status) {
    case 'new': return '#3b82f6';
    case 'contacted': return '#8b5cf6';
    case 'qualified': return '#06b6d4';
    case 'proposal': return '#f59e0b';
    case 'converted': return '#22c55e';
    case 'lost': return '#ef4444';
    case 'archived': return '#6b7280';
    default: return '#6b7280';
  }
}

export function getStatusLabel(status: LeadStatus | null): string {
  switch (status) {
    case 'new': return 'Novo';
    case 'contacted': return 'Contatado';
    case 'qualified': return 'Qualificado';
    case 'proposal': return 'Proposta';
    case 'converted': return 'Convertido';
    case 'lost': return 'Perdido';
    case 'archived': return 'Arquivado';
    default: return 'N/A';
  }
}

export function getPriorityColor(flag: LeadPriorityFlag | null): string {
  switch (flag) {
    case 'URGENT_CONTACT': return '#ef4444';
    case 'NURTURE_SEQUENCE': return '#f59e0b';
    case 'LONG_NURTURE': return '#6b7280';
    default: return '#6b7280';
  }
}

export function getPriorityLabel(flag: LeadPriorityFlag | null): string {
  switch (flag) {
    case 'URGENT_CONTACT': return '🚨 Urgente';
    case 'NURTURE_SEQUENCE': return '📧 Nutrição';
    case 'LONG_NURTURE': return '⏳ Longo Prazo';
    default: return '—';
  }
}

export function getScoreColor(score: number | null): string {
  if (score === null) return '#6b7280';
  if (score >= 75) return '#22c55e';
  if (score >= 50) return '#f59e0b';
  return '#ef4444';
}

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateShort(dateStr: string | null): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
  });
}
