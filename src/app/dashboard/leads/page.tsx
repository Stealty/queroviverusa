'use client';

import { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import ToggleButton from '@mui/material/ToggleButton';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import IconButton from '@mui/material/IconButton';
import Link from 'next/link';
import SearchIcon from '@mui/icons-material/Search';
import RefreshIcon from '@mui/icons-material/Refresh';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

import { DashboardLayout } from '@/components/templates/DashboardLayout';
import { StatusBadge } from '@/components/atoms/StatusBadge';
import { TemperatureBadge } from '@/components/atoms/TemperatureBadge';
import { ScoreGauge } from '@/components/atoms/ScoreGauge';
import { getLeads } from '@/services/leads';
import type { Lead } from '@/types';
import { formatDate, getPriorityLabel, getPriorityColor } from '@/lib/utils';

function LeadsContent() {
  const searchParams = useSearchParams();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tempFilter, setTempFilter] = useState<string>(searchParams.get('temperature') ?? 'all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getLeads({
        temperature: tempFilter !== 'all' ? tempFilter : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        search: search || undefined,
      });
      setLeads(data);
    } finally {
      setLoading(false);
    }
  }, [tempFilter, statusFilter, search]);

  useEffect(() => {
    const t = setTimeout(() => load(), 300);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <DashboardLayout title="Leads" subtitle={`${leads.length} leads encontrados`}>
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            <TextField
              placeholder="Buscar por nome, telefone, email..."
              size="small"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{
                flex: 1, minWidth: 220,
                '& .MuiOutlinedInput-root': {
                  backgroundColor: 'rgba(59,130,246,0.05)',
                  '& fieldset': { borderColor: 'rgba(59,130,246,0.2)' },
                  '&:hover fieldset': { borderColor: 'rgba(59,130,246,0.35)' },
                  '&.Mui-focused fieldset': { borderColor: '#3b82f6' },
                },
                '& .MuiInputBase-input': { color: '#f1f5f9' },
                '& .MuiInputBase-input::placeholder': { color: '#475569' },
              }}
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: '#475569', fontSize: 18 }} /></InputAdornment> }}
            />

            <ToggleButtonGroup
              value={tempFilter}
              exclusive
              onChange={(_, v) => v && setTempFilter(v)}
              size="small"
              sx={{ '& .MuiToggleButton-root': { color: '#64748b', borderColor: 'rgba(59,130,246,0.2)', px: 1.5, py: 0.5, fontSize: '0.78rem', textTransform: 'none' } }}
            >
              <ToggleButton value="all">Todos</ToggleButton>
              <ToggleButton value="hot" sx={{ '&.Mui-selected': { color: '#ef4444', backgroundColor: 'rgba(239,68,68,0.1)' } }}>🔥 Quente</ToggleButton>
              <ToggleButton value="warm" sx={{ '&.Mui-selected': { color: '#f59e0b', backgroundColor: 'rgba(245,158,11,0.1)' } }}>🌡️ Morno</ToggleButton>
              <ToggleButton value="cold" sx={{ '&.Mui-selected': { color: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.1)' } }}>❄️ Frio</ToggleButton>
            </ToggleButtonGroup>

            <ToggleButtonGroup
              value={statusFilter}
              exclusive
              onChange={(_, v) => v && setStatusFilter(v)}
              size="small"
              sx={{ '& .MuiToggleButton-root': { color: '#64748b', borderColor: 'rgba(59,130,246,0.2)', px: 1.5, py: 0.5, fontSize: '0.78rem', textTransform: 'none' } }}
            >
              <ToggleButton value="all">Todos Status</ToggleButton>
              <ToggleButton value="new">Novos</ToggleButton>
              <ToggleButton value="contacted">Contatados</ToggleButton>
              <ToggleButton value="converted">Convertidos</ToggleButton>
            </ToggleButtonGroup>

            <IconButton onClick={load} size="small" sx={{ color: '#64748b', '&:hover': { color: '#3b82f6' } }}>
              <RefreshIcon fontSize="small" />
            </IconButton>
          </Box>
        </CardContent>
      </Card>

      <Card>
        <CardContent sx={{ pb: '16px !important' }}>
          {loading ? (
            Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} variant="rounded" height={64} sx={{ bgcolor: '#1a2236', mb: 1 }} />
            ))
          ) : leads.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <Typography variant="h6" sx={{ color: '#475569', mb: 1 }}>Nenhum lead encontrado</Typography>
              <Typography variant="body2" sx={{ color: '#334155' }}>Tente ajustar os filtros</Typography>
            </Box>
          ) : (
            leads.map((lead, i) => (
              <Box key={lead.id}>
                {i > 0 && <Divider sx={{ borderColor: 'rgba(59,130,246,0.06)' }} />}
                <Link href={`/dashboard/leads/${lead.id}`}>
                  <Box
                    sx={{
                      display: 'flex', alignItems: 'center', gap: 2, py: 1.75, px: 1,
                      borderRadius: 1.5, cursor: 'pointer',
                      transition: 'background 0.15s',
                      '&:hover': { backgroundColor: 'rgba(59,130,246,0.06)' },
                    }}
                  >
                    <Avatar sx={{ width: 40, height: 40, background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)', fontSize: '0.85rem', fontWeight: 700, flexShrink: 0 }}>
                      {lead.lead_name?.slice(0, 2).toUpperCase() ?? '??'}
                    </Avatar>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" sx={{ color: '#f1f5f9', fontWeight: 600, mb: 0.25 }}>
                        {lead.lead_name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#64748b' }}>
                        {lead.lead_phone ?? '—'} · {lead.lead_email ?? 'Sem e-mail'}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'none', flexDirection: 'column', minWidth: 120, '@media (min-width:768px)': { display: 'flex' } }}>
                      <Typography variant="caption" sx={{ color: '#f1f5f9', fontWeight: 500 }}>{lead.lead_budget_raw ?? '—'}</Typography>
                      <Typography variant="caption" sx={{ color: '#64748b' }}>{lead.urgency ?? '—'}</Typography>
                    </Box>

                    {lead.priority_flag && (
                      <Typography variant="caption" sx={{ color: getPriorityColor(lead.priority_flag), fontWeight: 600, flexShrink: 0, display: { xs: 'none', lg: 'block' } }}>
                        {getPriorityLabel(lead.priority_flag)}
                      </Typography>
                    )}

                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexShrink: 0 }}>
                      <TemperatureBadge temperature={lead.temperature} />
                      <StatusBadge status={lead.status} />
                      <ScoreGauge score={lead.score} />
                    </Box>

                    <Box sx={{ flexShrink: 0, textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>
                      <Typography variant="caption" sx={{ color: '#475569', display: 'block' }}>
                        {formatDate(lead.created_at)}
                      </Typography>
                    </Box>

                    <ArrowForwardIcon sx={{ fontSize: 16, color: '#334155', flexShrink: 0 }} />
                  </Box>
                </Link>
              </Box>
            ))
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}

export default function LeadsPage() {
  return (
    <Suspense fallback={<Box sx={{ p: 3 }}><Typography sx={{ color: '#64748b' }}>Carregando...</Typography></Box>}>
      <LeadsContent />
    </Suspense>
  );
}
