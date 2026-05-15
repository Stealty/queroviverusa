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
import Link from 'next/link';
import PeopleIcon from '@mui/icons-material/People';
import WhatshotIcon from '@mui/icons-material/Whatshot';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import SpeedIcon from '@mui/icons-material/Speed';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import TodayIcon from '@mui/icons-material/Today';
import RefreshIcon from '@mui/icons-material/Refresh';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartTooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';

import { DashboardLayout } from '@/components/templates/DashboardLayout';
import { StatCard } from '@/components/molecules/StatCard';
import { StatusBadge } from '@/components/atoms/StatusBadge';
import { TemperatureBadge } from '@/components/atoms/TemperatureBadge';
import { ScoreGauge } from '@/components/atoms/ScoreGauge';
import {
  getDashboardStats,
  getLeadsByStatus,
  getLeadsByTemperature,
  getRecentLeads,
} from '@/services/leads';
import type { DashboardStats, Lead } from '@/types';
import { formatDateShort, getStatusLabel, getStatusColor } from '@/lib/utils';

const TEMP_COLORS = { hot: '#ef4444', warm: '#f59e0b', cold: '#3b82f6' };
const TEMP_LABELS = { hot: '🔥 Quente', warm: '🌡️ Morno', cold: '❄️ Frio' };

const STATUS_ORDER = ['new', 'contacted', 'qualified', 'proposal', 'converted', 'lost'];

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statusData, setStatusData] = useState<{ name: string; value: number; color: string }[]>([]);
  const [tempData, setTempData] = useState<{ name: string; value: number; color: string }[]>([]);
  const [recentLeads, setRecentLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [s, status, temp, recent] = await Promise.all([
        getDashboardStats(),
        getLeadsByStatus(),
        getLeadsByTemperature(),
        getRecentLeads(8),
      ]);
      setStats(s);
      setStatusData(
        STATUS_ORDER
          .filter((k) => status[k] !== undefined)
          .map((k) => ({ name: getStatusLabel(k as never), value: status[k], color: getStatusColor(k as never) }))
      );
      setTempData(
        Object.entries(temp)
          .filter(([, v]) => v > 0)
          .map(([k, v]) => ({ name: TEMP_LABELS[k as keyof typeof TEMP_LABELS] ?? k, value: v, color: TEMP_COLORS[k as keyof typeof TEMP_COLORS] ?? '#6b7280' }))
      );
      setRecentLeads(recent);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const conversionRate = stats ? (stats.total > 0 ? Math.round((stats.converted / stats.total) * 100) : 0) : 0;

  return (
    <DashboardLayout title="Dashboard" subtitle="Visão geral do pipeline de leads">
      {/* Refresh */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Tooltip title="Atualizar dados">
          <IconButton onClick={load} size="small" sx={{ color: '#64748b', '&:hover': { color: '#3b82f6' } }}>
            <RefreshIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      {/* KPI Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { title: 'Total de Leads', value: stats?.total ?? 0, icon: PeopleIcon, color: '#3b82f6', subtitle: `${stats?.newToday ?? 0} novos hoje` },
          { title: 'Leads Quentes 🔥', value: stats?.hot ?? 0, icon: WhatshotIcon, color: '#ef4444', subtitle: `${stats?.warm ?? 0} mornos / ${stats?.cold ?? 0} frios` },
          { title: 'Convertidos', value: stats?.converted ?? 0, icon: CheckCircleIcon, color: '#22c55e', subtitle: `${conversionRate}% taxa de conversão` },
          { title: 'Score Médio', value: stats?.avgScore ?? 0, icon: SpeedIcon, color: '#8b5cf6', subtitle: 'pontuação dos leads' },
          { title: 'Contato Urgente', value: stats?.urgentContact ?? 0, icon: NotificationsActiveIcon, color: '#f59e0b', subtitle: 'precisam de ação imediata' },
          { title: 'Novos Hoje', value: stats?.newToday ?? 0, icon: TodayIcon, color: '#06b6d4', subtitle: 'entradas recentes' },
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
        {/* Temperature Pie */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ height: 280 }}>
            <CardContent>
              <Typography variant="subtitle2" sx={{ color: '#94a3b8', mb: 2, fontWeight: 600 }}>
                Temperatura dos Leads
              </Typography>
              {loading ? (
                <Skeleton variant="circular" width={160} height={160} sx={{ mx: 'auto', bgcolor: '#1a2236' }} />
              ) : tempData.length === 0 ? (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200 }}>
                  <Typography variant="body2" sx={{ color: '#475569' }}>Sem dados</Typography>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <ResponsiveContainer width="60%" height={180}>
                    <PieChart>
                      <Pie data={tempData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={3}>
                        {tempData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <RechartTooltip
                        contentStyle={{ backgroundColor: '#1a2236', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 8, color: '#f1f5f9' }}
                        formatter={(v: number) => [v, 'Leads']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <Box sx={{ flex: 1 }}>
                    {tempData.map((d) => (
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
        <Grid size={{ xs: 12, md: 8 }}>
          <Card sx={{ height: 280 }}>
            <CardContent>
              <Typography variant="subtitle2" sx={{ color: '#94a3b8', mb: 2, fontWeight: 600 }}>
                Leads por Status (Pipeline)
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
                    <RechartTooltip
                      contentStyle={{ backgroundColor: '#1a2236', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 8, color: '#f1f5f9' }}
                      formatter={(v: number) => [v, 'Leads']}
                    />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {statusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Conversion Funnel */}
      {!loading && stats && stats.total > 0 && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="subtitle2" sx={{ color: '#94a3b8', fontWeight: 600 }}>
                Taxa de Conversão
              </Typography>
              <Typography variant="h6" sx={{ color: '#22c55e', fontWeight: 700 }}>
                {conversionRate}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={conversionRate}
              sx={{
                height: 10, borderRadius: 5,
                backgroundColor: 'rgba(34,197,94,0.1)',
                '& .MuiLinearProgress-bar': { background: 'linear-gradient(90deg, #16a34a, #22c55e)', borderRadius: 5 },
              }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
              <Typography variant="caption" sx={{ color: '#64748b' }}>{stats.total} total</Typography>
              <Typography variant="caption" sx={{ color: '#22c55e' }}>{stats.converted} convertidos</Typography>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Recent Leads */}
      <Card>
        <CardContent sx={{ pb: '16px !important' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="subtitle2" sx={{ color: '#94a3b8', fontWeight: 600 }}>
              Leads Recentes
            </Typography>
            <Link href="/dashboard/leads">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#3b82f6', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', '&:hover': { color: '#60a5fa' } }}>
                Ver todos <ArrowForwardIcon sx={{ fontSize: 14 }} />
              </Box>
            </Link>
          </Box>

          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} variant="rounded" height={56} sx={{ bgcolor: '#1a2236', mb: 1 }} />
            ))
          ) : recentLeads.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body2" sx={{ color: '#475569' }}>Nenhum lead encontrado</Typography>
            </Box>
          ) : (
            recentLeads.map((lead, i) => (
              <Box key={lead.id}>
                {i > 0 && <Divider sx={{ borderColor: 'rgba(59,130,246,0.06)' }} />}
                <Link href={`/dashboard/leads/${lead.id}`}>
                  <Box
                    sx={{
                      display: 'flex', alignItems: 'center', gap: 2, py: 1.5, px: 1,
                      borderRadius: 1.5, cursor: 'pointer',
                      transition: 'background 0.15s',
                      '&:hover': { backgroundColor: 'rgba(59,130,246,0.06)' },
                    }}
                  >
                    <Avatar sx={{ width: 36, height: 36, background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)', fontSize: '0.8rem', fontWeight: 700, flexShrink: 0 }}>
                      {lead.lead_name?.slice(0, 2).toUpperCase() ?? '??'}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" sx={{ color: '#f1f5f9', fontWeight: 600, mb: 0.25, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {lead.lead_name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#64748b' }}>
                        {lead.lead_phone ?? lead.lead_email ?? 'Sem contato'}
                        {lead.lead_budget_raw && ` · ${lead.lead_budget_raw}`}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexShrink: 0 }}>
                      <TemperatureBadge temperature={lead.temperature} />
                      <StatusBadge status={lead.status} />
                      <ScoreGauge score={lead.score} />
                    </Box>
                    <Typography variant="caption" sx={{ color: '#475569', flexShrink: 0, minWidth: 60, textAlign: 'right' }}>
                      {formatDateShort(lead.created_at)}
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
