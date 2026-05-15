import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { getScoreColor } from '@/lib/utils';

interface ScoreGaugeProps {
  score: number | null;
  size?: 'sm' | 'md';
}

export function ScoreGauge({ score, size = 'sm' }: ScoreGaugeProps) {
  const color = getScoreColor(score);
  const dim = size === 'sm' ? 44 : 60;
  const strokeWidth = size === 'sm' ? 4 : 5;
  const r = (dim - strokeWidth * 2) / 2;
  const circ = 2 * Math.PI * r;
  const pct = score !== null ? score / 100 : 0;

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <Box sx={{ position: 'relative', width: dim, height: dim }}>
        <svg width={dim} height={dim} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={dim / 2} cy={dim / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={strokeWidth} />
          <circle
            cx={dim / 2} cy={dim / 2} r={r} fill="none"
            stroke={color} strokeWidth={strokeWidth}
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - pct)}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.6s ease' }}
          />
        </svg>
        <Typography
          variant="caption"
          sx={{
            position: 'absolute', inset: 0, display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            color, fontWeight: 700, fontSize: size === 'sm' ? '0.65rem' : '0.8rem',
          }}
        >
          {score ?? '—'}
        </Typography>
      </Box>
    </Box>
  );
}
