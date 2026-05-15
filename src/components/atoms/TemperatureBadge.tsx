import Chip from '@mui/material/Chip';
import type { LeadTemperature } from '@/types';
import { getTemperatureColor, getTemperatureLabel } from '@/lib/utils';

interface TemperatureBadgeProps {
  temperature: LeadTemperature | null;
  size?: 'small' | 'medium';
}

export function TemperatureBadge({ temperature, size = 'small' }: TemperatureBadgeProps) {
  const color = getTemperatureColor(temperature);
  const label = getTemperatureLabel(temperature);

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
