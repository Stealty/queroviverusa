import type { LeadStatus } from '@/types';

export function getLeadStatusColor(status: LeadStatus | null): string {
  switch (status) {
    case 'new': return '#3b82f6';
    case 'contacted': return '#8b5cf6';
    case 'converted': return '#22c55e';
    case 'lost': return '#ef4444';
    default: return '#6b7280';
  }
}

export function getLeadStatusLabel(status: LeadStatus | null): string {
  switch (status) {
    case 'new': return 'Novo';
    case 'contacted': return 'Contatado';
    case 'converted': return 'Convertido';
    case 'lost': return 'Perdido';
    default: return 'N/A';
  }
}

export function getScoreColor(score: number | null): string {
  if (score === null) return '#6b7280';
  if (score >= 70) return '#22c55e';
  if (score >= 45) return '#f59e0b';
  return '#ef4444';
}

export function getScoreLabel(score: number | null): string {
  if (score === null) return 'N/A';
  if (score >= 70) return 'Alto';
  if (score >= 45) return 'Médio';
  return 'Baixo';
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

export function formatRelativeDate(dateStr: string | null): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffMin < 1) return 'Agora mesmo';
  if (diffMin < 60) return `${diffMin}m atrás`;
  if (diffHour < 24) return `${diffHour}h atrás`;
  if (diffDay < 7) return `${diffDay}d atrás`;
  return formatDateShort(dateStr);
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

export function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen) + '…';
}

// Legacy compat – used in existing atoms/badges
export function getStatusColor(status: LeadStatus | null): string {
  return getLeadStatusColor(status);
}

export function getStatusLabel(status: LeadStatus | null): string {
  return getLeadStatusLabel(status);
}
