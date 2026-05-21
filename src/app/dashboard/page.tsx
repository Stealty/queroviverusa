'use client';

import { useEffect, useState, useCallback } from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid2';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import LinearProgress from '@mui/material/LinearProgress';
import Avatar from '@mui/material/Avatar';
import Skeleton from '@mui/material/Skeleton';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Chip from '@mui/material/Chip';
import Link from 'next/link';
import PeopleIcon from '@mui/icons-material/People';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import SpeedIcon from '@mui/icons-material/Speed';
import TodayIcon from '@mui/icons-material/Today';
import RefreshIcon from '@mui/icons-material/Refresh';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbDownIcon from '@mui/icons-material/ThumbDown';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartTooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';

import { DashboardLayout } from '@/components/templates/DashboardLayout';
import { StatCard } from '@/components/molecules/StatCard';
import { ScoreGauge } from '@/components/atoms/ScoreGauge';
import {
  getDashboardStats,
  getRecentSubmissions,
  getSubmissionsByStatus,
  getSubmissionsByAgent,
} from '@/services/submissionService';
import type { DashboardStats, LeadSubmission } from '@/types';
import { getLeadStatusLabel, getLeadStatusColor, formatRelativeDate } from '@/lib/utils';
import { useAuth } from '@/lib/providers/AuthProvider';

const STATUS_COLORS: Record<string, string> = {
  new: '#3b82f6', contacted: '#8b5cf6', converted: '#22c55e', lost: '#ef4444',
};

export default function DashboardPage() {
  const { profile, loading: authLoading } = useAuth();
  const isAdmin = profile?.role === 'admin';
  const agentCode = profile?.agent_code;

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statusData, setStatusData] = useState<{ name: string; value: number; color: string }[]>([]);
  const [qualData, setQualData] = useState<{ name: string; value: number; color: string }[]>([]);
  const [agentData, setAgentData] = useState<{ agent_id: string; count: number }[]>([]);
  const [recentLeads, setRecentLeads] = useState<LeadSubmission[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!agentCode) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const agentFilter = isAdmin ? undefined : agentCode;

      const [s, statusRaw, recent, agentRaw] = await Promise.all([
        getDashboardStats(agentFilter),
        getSubmissionsByStatus(agentFilter),
        getRecentSubmissions(8, agentFilter),
        isAdmin ? getSubmissionsByAgent() : Promise.resolve([]),
      ]);

      setStats(s);
      setStatusData(
        Object.entries(statusRaw).map(([k, v]) => ({
          name: getLeadStatusLabel(k as never),
          value: v,
          color: getLeadStatusColor(k as never),
        }))
      );
      setQualData([
        { name: 'Qualificados', value: s.qualified, color: '#22c55e' },
        { name: 'Desqualificados', value: s.disqualified, color: '#ef4444' },
      ].filter((d) => d.value > 0));
      setAgentData(agentRaw.sort((a, b) => b.count - a.count).slice(0, 5));
      setRecentLeads(recent);
    } catch (err) {
      console.error('Dashboard load error', err);
    } finally {
      setLoading(false);
    }
  }, [agentCode, isAdmin]);

  useEffect(() => {
    if (authLoading) return;
    load();
  }, [authLoading, load]);

  const conversionRate = stats && stats.total > 0
    ? Math.round((stats.converted / stats.total) * 100) : 0;

  const qualRate = stats && stats.total > 0
    ? Math.round((stats.qualified / stats.total) * 100) : 0;

  return (
    <DashboardLayout
      title={isAdmin ? 'Dashboard Admin' : `Meus Leads`}
      subtitle={isAdmin ? 'Visão geral do sistema' : `Corretor: ${profile?.agent_code ?? ''}`}
    >
      {/* Refresh */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Tooltip title="Atualizar">
          <IconButton onClick={load} size="small" sx={{ color: '#64748b', '&:hover': { color: '#3b82f6' } }}>
            <RefreshIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      {/* KPI Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { title: 'Total de Leads', value: stats?.total ?? 0, icon: PeopleIcon, color: '#3b82f6', subtitle: `${stats?.newToday ?? 0} novos hoje` },
          { title: 'Qualificados', value: stats?.qualified ?? 0, icon: ThumbUpIcon, color: '#22c55e', subtitle: `${qualRate}% de qualificação` },
          { title: 'Desqualificados', value: stats?.disqualified ?? 0, icon: ThumbDownIcon, color: '#ef4444', subtitle: 'precisam de mais preparo' },
          { title: 'Score Médio', value: stats?.avgScore ?? 0, icon: SpeedIcon, color: '#8b5cf6', subtitle: 'pontuação média' },
          { title: 'Convertidos', value: stats?.converted ?? 0, icon: CheckCircleIcon, color: '#06b6d4', subtitle: `${conversionRate}% de conversão` },
          { title: 'Novos Hoje', value: stats?.newToday ?? 0, icon: TodayIcon, color: '#f59e0b', subtitle: 'entradas recentes' },
        ].map((card) => (
          <Grid key={card.title} size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
            {loading ? (
              <Skeleton variant="rounded" height={110} sx={{ bgcolor: '#1a2236' }} />
            ) : (
              <StatCard {...card} />
            )}
          </Grid>
        ))}
      </Grid>

      {/* Charts Row */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {/* Qualification Pie */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ height: 280 }}>
            <CardContent>
              <Typography variant="subtitle2" sx={{ color: '#94a3b8', mb: 2, fontWeight: 600 }}>
                Qualificação
              </Typography>
              {loading ? (
                <Skeleton variant="circular" width={160} height={160} sx={{ mx: 'auto', bgcolor: '#1a2236' }} />
              ) : qualData.length === 0 ? (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200 }}>
                  <Typography variant="body2" sx={{ color: '#475569' }}>Sem dados</Typography>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <ResponsiveContainer width="60%" height={180}>
                    <PieChart>
                      <Pie data={qualData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={3}>
                        {qualData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <RechartTooltip contentStyle={{ backgroundColor: '#1a2236', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 8, color: '#f1f5f9' }} formatter={(v: number) => [v, 'Leads']} />
                    </PieChart>
                  </ResponsiveContainer>
                  <Box sx={{ flex: 1 }}>
                    {qualData.map((d) => (
                      <Box key={d.name} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Box sx={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: d.color, flexShrink: 0 }} />
                        <Box>
                          <Typography variant="caption" sx={{ color: '#94a3b8', display: 'block', lineHeight: 1.2 }}>{d.name}</Typography>
                          <Typography variant="caption" sx={{ color: '#f1f5f9', fontWeight: 700 }}>{d.value}</Typography>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Status Bar Chart */}
        <Grid size={{ xs: 12, md: isAdmin ? 5 : 8 }}>
          <Card sx={{ height: 280 }}>
            <CardContent>
              <Typography variant="subtitle2" sx={{ color: '#94a3b8', mb: 2, fontWeight: 600 }}>
                Pipeline de Leads
              </Typography>
              {loading ? (
                <Skeleton variant="rounded" height={200} sx={{ bgcolor: '#1a2236' }} />
              ) : statusData.length === 0 ? (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200 }}>
                  <Typography variant="body2" sx={{ color: '#475569' }}>Sem dados</Typography>
                </Box>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={statusData} barSize={32}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <RechartTooltip contentStyle={{ backgroundColor: '#1a2236', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 8, color: '#f1f5f9' }} formatter={(v: number) => [v, 'Leads']} />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {statusData.map((entry, i) => <Cell key={i} fill={STATUS_COLORS[entry.name] ?? '#3b82f6'} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Top Agents (admin only) */}
        {isAdmin && (
          <Grid size={{ xs: 12, md: 3 }}>
            <Card sx={{ height: 280 }}>
              <CardContent>
                <Typography variant="subtitle2" sx={{ color: '#94a3b8', mb: 2, fontWeight: 600 }}>
                  Top Corretores
                </Typography>
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} height={28} sx={{ bgcolor: '#1a2236', mb: 0.5 }} />)
                ) : agentData.length === 0 ? (
                  <Typography variant="body2" sx={{ color: '#475569' }}>Sem dados</Typography>
                ) : (
                  agentData.map((a, i) => (
                    <Box key={a.agent_id} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Typography variant="caption" sx={{ color: '#475569', width: 14, flexShrink: 0 }}>{i + 1}</Typography>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="caption" sx={{ color: '#f1f5f9', fontWeight: 600, display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {a.agent_id}
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={agentData[0]?.count ? (a.count / agentData[0].count) * 100 : 0}
                          sx={{ height: 4, borderRadius: 2, mt: 0.25, bgcolor: 'rgba(59,130,246,0.1)', '& .MuiLinearProgress-bar': { bgcolor: '#3b82f6' } }}
                        />
                      </Box>
                      <Typography variant="caption" sx={{ color: '#60a5fa', fontWeight: 700, flexShrink: 0 }}>{a.count}</Typography>
                    </Box>
                  ))
                )}
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>

      {/* Conversion Funnel */}
      {!loading && stats && stats.total > 0 && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                  <Typography variant="subtitle2" sx={{ color: '#94a3b8', fontWeight: 600 }}>Taxa de Qualificação</Typography>
                  <Typography variant="h6" sx={{ color: '#22c55e', fontWeight: 700 }}>{qualRate}%</Typography>
                </Box>
                <LinearProgress variant="determinate" value={qualRate} sx={{ height: 8, borderRadius: 5, bgcolor: 'rgba(34,197,94,0.1)', '& .MuiLinearProgress-bar': { background: 'linear-gradient(90deg, #16a34a, #22c55e)', borderRadius: 5 } }} />
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                  <Typography variant="subtitle2" sx={{ color: '#94a3b8', fontWeight: 600 }}>Taxa de Conversão</Typography>
                  <Typography variant="h6" sx={{ color: '#06b6d4', fontWeight: 700 }}>{conversionRate}%</Typography>
                </Box>
                <LinearProgress variant="determinate" value={conversionRate} sx={{ height: 8, borderRadius: 5, bgcolor: 'rgba(6,182,212,0.1)', '& .MuiLinearProgress-bar': { background: 'linear-gradient(90deg, #0891b2, #06b6d4)', borderRadius: 5 } }} />
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Recent Leads */}
      <Card>
        <CardContent sx={{ pb: '16px !important' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="subtitle2" sx={{ color: '#94a3b8', fontWeight: 600 }}>Leads Recentes</Typography>
            <Link href="/dashboard/leads">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#3b82f6', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', '&:hover': { color: '#60a5fa' } }}>
                Ver todos <ArrowForwardIcon sx={{ fontSize: 14 }} />
              </Box>
            </Link>
          </Box>

          {loading ? (
            Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} variant="rounded" height={56} sx={{ bgcolor: '#1a2236', mb: 1 }} />)
          ) : recentLeads.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body2" sx={{ color: '#475569' }}>Nenhum lead ainda</Typography>
              <Typography variant="caption" sx={{ color: '#334155', mt: 0.5, display: 'block' }}>
                Compartilhe o link do formulário com seus clientes
              </Typography>
            </Box>
          ) : (
            recentLeads.map((lead, i) => (
              <Box key={lead.id}>
                {i > 0 && <Divider sx={{ borderColor: 'rgba(59,130,246,0.06)' }} />}
                <Link href={`/dashboard/leads/${lead.id}`}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.5, px: 1, borderRadius: 1.5, cursor: 'pointer', transition: 'background 0.15s', '&:hover': { backgroundColor: 'rgba(59,130,246,0.06)' } }}>
                    <Avatar sx={{ width: 36, height: 36, background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)', fontSize: '0.8rem', fontWeight: 700, flexShrink: 0 }}>
                      {(lead.lead_name ?? '?').slice(0, 2).toUpperCase()}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" sx={{ color: '#f1f5f9', fontWeight: 600, mb: 0.25, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {lead.lead_name ?? 'Lead Anônimo'}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#64748b' }}>
                        {lead.lead_phone ?? lead.lead_email ?? 'Sem contato'}
                        {isAdmin && ` · ${lead.agent_id}`}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexShrink: 0 }}>
                      <Chip
                        label={lead.qualified ? '✓ Qualificado' : '✗ Desqualificado'}
                        size="small"
                        sx={{
                          backgroundColor: lead.qualified ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)',
                          color: lead.qualified ? '#22c55e' : '#ef4444',
                          fontWeight: 600, fontSize: '0.7rem',
                        }}
                      />
                      <Chip
                        label={getLeadStatusLabel(lead.status)}
                        size="small"
                        sx={{ backgroundColor: `${getLeadStatusColor(lead.status)}18`, color: getLeadStatusColor(lead.status), fontWeight: 600, fontSize: '0.7rem' }}
                      />
                      <ScoreGauge score={lead.score} />
                    </Box>
                    <Typography variant="caption" sx={{ color: '#475569', flexShrink: 0, minWidth: 55, textAlign: 'right' }}>
                      {formatRelativeDate(lead.created_at)}
                    </Typography>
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
