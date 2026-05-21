'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Skeleton from '@mui/material/Skeleton';
import Divider from '@mui/material/Divider';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid2';
import Snackbar from '@mui/material/Snackbar';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import PersonOffIcon from '@mui/icons-material/PersonOff';
import PersonIcon from '@mui/icons-material/Person';

import { DashboardLayout } from '@/components/templates/DashboardLayout';
import { getAgents, toggleAgentStatus } from '@/services/agentService';
import { createAgentAction } from './actions';
import type { AgentProfile } from '@/types';
import { formatDateShort } from '@/lib/utils';
import { useAuth } from '@/lib/providers/AuthProvider';

// ─── Create Agent Dialog ──────────────────────────────────────────────────────

interface CreateDialogProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

function CreateAgentDialog({ open, onClose, onCreated }: CreateDialogProps) {
  const [form, setForm] = useState({ full_name: '', email: '', password: '', agent_code: '', company: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const update = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async () => {
    if (!form.full_name || !form.email || !form.password || !form.agent_code) {
      setError('Preencha todos os campos obrigatórios.');
      return;
    }
    setLoading(true);
    setError('');
    const result = await createAgentAction({
      full_name: form.full_name,
      email: form.email,
      password: form.password,
      agent_code: form.agent_code,
      company: form.company || undefined,
      phone: form.phone || undefined,
    });
    setLoading(false);
    if (!result.success) {
      setError(result.error ?? 'Erro desconhecido');
    } else {
      setForm({ full_name: '', email: '', password: '', agent_code: '', company: '', phone: '' });
      onCreated();
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { backgroundColor: '#111827', border: '1px solid rgba(59,130,246,0.2)' } }}>
      <DialogTitle sx={{ color: '#f1f5f9', fontWeight: 700 }}>Novo Corretor</DialogTitle>
      <DialogContent dividers sx={{ borderColor: 'rgba(59,130,246,0.1)' }}>
        <Grid container spacing={1.5} sx={{ mt: 0 }}>
          <Grid size={12}>
            <TextField fullWidth size="small" label="Nome completo *" value={form.full_name} onChange={(e) => update('full_name', e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth size="small" label="E-mail *" type="email" value={form.email} onChange={(e) => update('email', e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth size="small" label="Senha inicial *" type="password" value={form.password} onChange={(e) => update('password', e.target.value)} helperText="Min. 6 caracteres" />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth size="small" label="Código do corretor * (ex: JOAO01)" value={form.agent_code}
              onChange={(e) => update('agent_code', e.target.value.toUpperCase())}
              helperText="Usado na URL do formulário"
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth size="small" label="Telefone / WhatsApp" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
          </Grid>
          <Grid size={12}>
            <TextField fullWidth size="small" label="Empresa / Imobiliária" value={form.company} onChange={(e) => update('company', e.target.value)} />
          </Grid>
          {error && (
            <Grid size={12}>
              <Typography variant="body2" sx={{ color: '#ef4444' }}>{error}</Typography>
            </Grid>
          )}
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', color: '#64748b' }}>Cancelar</Button>
        <Button variant="contained" onClick={handleSubmit} disabled={loading} sx={{ textTransform: 'none' }}>
          {loading ? 'Criando...' : 'Criar corretor'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AgentsPage() {
  const router = useRouter();
  const { profile, loading: authLoading } = useAuth();
  const isAdmin = profile?.role === 'admin';

  const [agents, setAgents] = useState<AgentProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [snack, setSnack] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAgents();
      setAgents(data);
    } catch (err) {
      console.error('Agents load error', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin) {
      router.push('/dashboard');
      return;
    }
    load();
  }, [authLoading, isAdmin, load, router]);

  const handleToggleStatus = async (agent: AgentProfile) => {
    await toggleAgentStatus(agent.id, !agent.is_active);
    setAgents((prev) => prev.map((a) => a.id === agent.id ? { ...a, is_active: !a.is_active } : a));
    setSnack(agent.is_active ? 'Corretor desativado' : 'Corretor ativado');
  };

  const copyFormLink = (agentCode: string) => {
    const base = window.location.origin;
    const url = `${base}/formulario?agent=${agentCode}`;
    navigator.clipboard.writeText(url);
    setSnack('Link copiado!');
  };

  return (
    <DashboardLayout title="Corretores" subtitle="Gerencie os corretores cadastrados no sistema">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="body2" sx={{ color: '#64748b' }}>
          {loading ? '...' : `${agents.length} corretor${agents.length !== 1 ? 'es' : ''} cadastrado${agents.length !== 1 ? 's' : ''}`}
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreateOpen(true)} sx={{ textTransform: 'none' }}>
          Novo corretor
        </Button>
      </Box>

      <Card>
        <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
          {/* Header */}
          <Box sx={{ display: 'flex', alignItems: 'center', px: 2, py: 1, borderBottom: '1px solid rgba(59,130,246,0.08)', gap: 1.5 }}>
            <Box sx={{ flex: 2 }}>
              <Typography variant="caption" sx={{ color: '#475569', fontWeight: 600, textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: '0.06em' }}>Corretor</Typography>
            </Box>
            <Typography variant="caption" sx={{ color: '#475569', fontWeight: 600, width: 110, textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: '0.06em', display: { xs: 'none', md: 'block' } }}>Código</Typography>
            <Typography variant="caption" sx={{ color: '#475569', fontWeight: 600, width: 160, textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: '0.06em', display: { xs: 'none', lg: 'block' } }}>Empresa</Typography>
            <Typography variant="caption" sx={{ color: '#475569', fontWeight: 600, width: 80, textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: '0.06em' }}>Status</Typography>
            <Typography variant="caption" sx={{ color: '#475569', fontWeight: 600, width: 80, textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: '0.06em', display: { xs: 'none', sm: 'block' } }}>Cadastro</Typography>
            <Box sx={{ width: 96 }} />
          </Box>

          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <Box key={i} sx={{ px: 2, py: 1.5, borderBottom: '1px solid rgba(59,130,246,0.04)' }}>
                <Skeleton height={40} sx={{ bgcolor: '#1a2236' }} />
              </Box>
            ))
          ) : agents.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <Typography variant="body2" sx={{ color: '#475569' }}>Nenhum corretor cadastrado.</Typography>
              <Button size="small" onClick={() => setCreateOpen(true)} sx={{ mt: 1, textTransform: 'none' }}>Criar o primeiro corretor</Button>
            </Box>
          ) : (
            agents.map((agent, i) => (
              <Box key={agent.id}>
                {i > 0 && <Divider sx={{ borderColor: 'rgba(59,130,246,0.05)' }} />}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1.25 }}>
                  <Avatar sx={{ width: 34, height: 34, background: agent.is_active ? 'linear-gradient(135deg, #1d4ed8, #3b82f6)' : '#334155', fontSize: '0.75rem', fontWeight: 700, flexShrink: 0 }}>
                    {agent.full_name.slice(0, 2).toUpperCase()}
                  </Avatar>
                  <Box sx={{ flex: 2, minWidth: 0 }}>
                    <Typography variant="body2" sx={{ color: agent.is_active ? '#f1f5f9' : '#64748b', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {agent.full_name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#475569', display: 'block' }}>{agent.email}</Typography>
                  </Box>
                  <Box sx={{ width: 110, display: { xs: 'none', md: 'block' } }}>
                    <Chip
                      label={agent.agent_code}
                      size="small"
                      sx={{ fontSize: '0.7rem', backgroundColor: 'rgba(59,130,246,0.1)', color: '#60a5fa', fontWeight: 600 }}
                    />
                  </Box>
                  <Typography variant="caption" sx={{ color: '#64748b', width: 160, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: { xs: 'none', lg: 'block' } }}>
                    {agent.company ?? '—'}
                  </Typography>
                  <Box sx={{ width: 80 }}>
                    <Chip
                      label={agent.role === 'admin' ? 'Admin' : agent.is_active ? 'Ativo' : 'Inativo'}
                      size="small"
                      sx={{
                        fontSize: '0.68rem', fontWeight: 600,
                        backgroundColor: agent.role === 'admin' ? 'rgba(139,92,246,0.15)' : agent.is_active ? 'rgba(34,197,94,0.15)' : 'rgba(100,116,139,0.15)',
                        color: agent.role === 'admin' ? '#a78bfa' : agent.is_active ? '#22c55e' : '#64748b',
                      }}
                    />
                  </Box>
                  <Typography variant="caption" sx={{ color: '#475569', width: 80, display: { xs: 'none', sm: 'block' } }}>
                    {formatDateShort(agent.created_at)}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, width: 96, justifyContent: 'flex-end' }}>
                    <Tooltip title="Copiar link do formulário">
                      <IconButton size="small" onClick={() => copyFormLink(agent.agent_code)} sx={{ color: '#64748b', '&:hover': { color: '#3b82f6' } }}>
                        <ContentCopyIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Editar">
                      <IconButton size="small" onClick={() => router.push(`/dashboard/agents/${agent.id}`)} sx={{ color: '#64748b', '&:hover': { color: '#3b82f6' } }}>
                        <EditIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                    {agent.role !== 'admin' && (
                      <Tooltip title={agent.is_active ? 'Desativar' : 'Ativar'}>
                        <IconButton size="small" onClick={() => handleToggleStatus(agent)} sx={{ color: '#64748b', '&:hover': { color: agent.is_active ? '#ef4444' : '#22c55e' } }}>
                          {agent.is_active ? <PersonOffIcon sx={{ fontSize: 16 }} /> : <PersonIcon sx={{ fontSize: 16 }} />}
                        </IconButton>
                      </Tooltip>
                    )}
                  </Box>
                </Box>
              </Box>
            ))
          )}
        </CardContent>
      </Card>

      <CreateAgentDialog open={createOpen} onClose={() => setCreateOpen(false)} onCreated={load} />
      <Snackbar open={!!snack} autoHideDuration={3000} onClose={() => setSnack('')} message={snack} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} />
    </DashboardLayout>
  );
}
