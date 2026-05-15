import Chip from '@mui/material/Chip';
import type { LeadStatus } from '@/types';
import { getStatusColor, getStatusLabel } from '@/lib/utils';

interface StatusBadgeProps {
  status: LeadStatus | null;
  size?: 'small' | 'medium';
}

export function StatusBadge({ status, size = 'small' }: StatusBadgeProps) {
  const color = getStatusColor(status);
  const label = getStatusLabel(status);

  return (
    <Chip
      label={label}
      size={size}
      sx={{
        backgroundColor: `${color}22`,
        color: color,
        border: `1px solid ${color}44`,
        fontWeight: 600,
        fontSize: size === 'small' ? '0.72rem' : '0.8rem',
      }}
    />
  );
}
