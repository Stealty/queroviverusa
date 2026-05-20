import Chip from '@mui/material/Chip';

const TEMP_MAP: Record<string, { color: string; label: string }> = {
  hot: { color: '#ef4444', label: '🔥 Quente' },
  warm: { color: '#f59e0b', label: '🌡️ Morno' },
  cold: { color: '#3b82f6', label: '❄️ Frio' },
};

interface TemperatureBadgeProps {
  temperature: string | null;
  size?: 'small' | 'medium';
}

export function TemperatureBadge({ temperature, size = 'small' }: TemperatureBadgeProps) {
  const { color, label } = TEMP_MAP[temperature ?? ''] ?? { color: '#6b7280', label: 'N/A' };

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
