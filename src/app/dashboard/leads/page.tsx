'use client';

import { useEffect, useState, useCallback } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import InputAdornment from '@mui/material/InputAdornment';
import Link from 'next/link';
import SearchIcon from '@mui/icons-material/Search';
import RefreshIcon from '@mui/icons-material/Refresh';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';

import { DashboardLayout } from '@/components/templates/DashboardLayout';
import { ScoreGauge } from '@/components/atoms/ScoreGauge';
import { getSubmissions } from '@/services/submissionService';
import type { LeadSubmission, LeadStatus } from '@/types';
import { formatRelativeDate, getLeadStatusLabel, getLeadStatusColor } from '@/lib/utils';
import { useAuth } from '@/lib/providers/AuthProvider';

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'Todos os status' },
  { value: 'new', label: 'Novo' },
  { value: 'contacted', label: 'Contatado' },
  { value: 'converted', label: 'Convertido' },
  { value: 'lost', label: 'Perdido' },
];

const QUAL_OPTIONS = [
  { value: '', label: 'Qualificação' },
  { value: 'true', label: '✓ Qualificados' },
  { value: 'false', label: '✗ Desqualificados' },
];

export default function LeadsPage() {
  const { profile, loading: authLoading } = useAuth();
  const isAdmin = profile?.role === 'admin';
  const agentCode = profile?.agent_code;

  const [leads, setLeads] = useState<LeadSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [qualFilter, setQualFilter] = useState('');

  const load = useCallback(async () => {
    if (!agentCode) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await getSubmissions({
        agentId: isAdmin ? undefined : agentCode,
        status: statusFilter ? (statusFilter as LeadStatus) : undefined,
        qualified: qualFilter === 'true' ? true : qualFilter === 'false' ? false : undefined,
        search: search || undefined,
      });
      setLeads(data);
    } catch (err) {
      console.error('Leads load error', err);
    } finally {
      setLoading(false);
    }
  }, [agentCode, isAdmin, statusFilter, qualFilter, search]);

  useEffect(() => {
    if (authLoading) return;
    const t = setTimeout(() => load(), 250);
    return () => clearTimeout(t);
  }, [authLoading, load]);

  return (
    <DashboardLayout title="Leads" subtitle={isAdmin ? 'Todos os leads do sistema' : 'Seus leads'}>
      {/* Filters */}
      <Card sx={{ mb: 2 }}>
        <CardContent sx={{ pb: '12px !important', pt: '12px !important' }}>
          <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
            <TextField
              size="small"
              placeholder="Buscar por nome, e-mail ou telefone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ flex: '1 1 220px', '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: 18, color: '#64748b' }} />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              select size="small"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{ minWidth: 160, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            >
              {STATUS_OPTIONS.map((o) => (
                <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
              ))}
            </TextField>
            <TextField
              select size="small"
              value={qualFilter}
              onChange={(e) => setQualFilter(e.target.value)}
              sx={{ minWidth: 175, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            >
              {QUAL_OPTIONS.map((o) => (
                <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
              ))}
            </TextField>
            <Tooltip title="Atualizar">
              <IconButton onClick={load} size="small" sx={{ color: '#64748b', '&:hover': { color: '#3b82f6' } }}>
                <RefreshIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Typography variant="caption" sx={{ color: '#475569', ml: 'auto' }}>
              {loading ? '...' : `${leads.length} lead${leads.length !== 1 ? 's' : ''}`}
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {/* List */}
      <Card>
        <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
          {/* Column headers */}
          <Box sx={{ display: 'flex', alignItems: 'center', px: 2, py: 1, borderBottom: '1px solid rgba(59,130,246,0.08)', gap: 1.5 }}>
            <Box sx={{ flex: 2, minWidth: 0 }}>
              <Typography variant="caption" sx={{ color: '#475569', fontWeight: 600, textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: '0.06em' }}>Lead</Typography>
            </Box>
            <Typography variant="caption" sx={{ color: '#475569', fontWeight: 600, width: 120, textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: '0.06em', display: { xs: 'none', md: 'block' } }}>Contato</Typography>
            {isAdmin && <Typography variant="caption" sx={{ color: '#475569', fontWeight: 600, width: 90, textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: '0.06em', display: { xs: 'none', lg: 'block' } }}>Corretor</Typography>}
            <Typography variant="caption" sx={{ color: '#475569', fontWeight: 600, width: 120, textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: '0.06em' }}>Qualificação</Typography>
            <Typography variant="caption" sx={{ color: '#475569', fontWeight: 600, width: 90, textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: '0.06em', display: { xs: 'none', sm: 'block' } }}>Status</Typography>
            <Typography variant="caption" sx={{ color: '#475569', fontWeight: 600, width: 56, textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: '0.06em', display: { xs: 'none', md: 'block' } }}>Score</Typography>
            <Typography variant="caption" sx={{ color: '#475569', fontWeight: 600, width: 65, textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: '0.06em', textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>Data</Typography>
            <Box sx={{ width: 20 }} />
          </Box>

          {loading ? (
            Array.from({ length: 8 }).map((_, i) => (
              <Box key={i} sx={{ px: 2, py: 1.5, borderBottom: '1px solid rgba(59,130,246,0.04)' }}>
                <Skeleton height={40} sx={{ bgcolor: '#1a2236' }} />
              </Box>
            ))
          ) : leads.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <Typography variant="body2" sx={{ color: '#475569' }}>Nenhum lead encontrado</Typography>
              <Typography variant="caption" sx={{ color: '#334155', mt: 0.5, display: 'block' }}>
                Tente ajustar os filtros ou compartilhe o formulário
              </Typography>
            </Box>
          ) : (
            leads.map((lead, i) => (
              <Box key={lead.id}>
                {i > 0 && <Divider sx={{ borderColor: 'rgba(59,130,246,0.05)' }} />}
                <Link href={`/dashboard/leads/${lead.id}`}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1.5, cursor: 'pointer', transition: 'background 0.12s', '&:hover': { backgroundColor: 'rgba(59,130,246,0.05)' } }}>
                    <Avatar sx={{ width: 34, height: 34, background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)', fontSize: '0.75rem', fontWeight: 700, flexShrink: 0 }}>
                      {(lead.lead_name ?? '?').slice(0, 2).toUpperCase()}
                    </Avatar>
                    <Box sx={{ flex: 2, minWidth: 0 }}>
                      <Typography variant="body2" sx={{ color: '#f1f5f9', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {lead.lead_name ?? 'Lead Anônimo'}
                      </Typography>
                    </Box>
                    <Typography variant="caption" sx={{ color: '#64748b', width: 120, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: { xs: 'none', md: 'block' } }}>
                      {lead.lead_phone ?? lead.lead_email ?? '—'}
                    </Typography>
                    {isAdmin && (
                      <Typography variant="caption" sx={{ color: '#475569', width: 90, fontWeight: 500, display: { xs: 'none', lg: 'block' } }}>
                        {lead.agent_id}
                      </Typography>
                    )}
                    <Box sx={{ width: 120 }}>
                      <Chip
                        label={lead.qualified ? '✓ Qualificado' : lead.qualified === false ? '✗ Desqualif.' : '—'}
                        size="small"
                        sx={{
                          backgroundColor: lead.qualified ? 'rgba(34,197,94,0.15)' : lead.qualified === false ? 'rgba(239,68,68,0.15)' : 'rgba(100,116,139,0.15)',
                          color: lead.qualified ? '#22c55e' : lead.qualified === false ? '#ef4444' : '#64748b',
                          fontWeight: 600, fontSize: '0.68rem',
                        }}
                      />
                    </Box>
                    <Box sx={{ width: 90, display: { xs: 'none', sm: 'block' } }}>
                      <Chip
                        label={getLeadStatusLabel(lead.status)}
                        size="small"
                        sx={{ backgroundColor: `${getLeadStatusColor(lead.status)}18`, color: getLeadStatusColor(lead.status), fontWeight: 600, fontSize: '0.68rem' }}
                      />
                    </Box>
                    <Box sx={{ width: 56, display: { xs: 'none', md: 'flex' }, alignItems: 'center' }}>
                      <ScoreGauge score={lead.score} />
                    </Box>
                    <Typography variant="caption" sx={{ color: '#475569', width: 65, textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>
                      {formatRelativeDate(lead.created_at)}
                    </Typography>
                    <ArrowForwardIosIcon sx={{ fontSize: 11, color: '#334155', flexShrink: 0 }} />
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
