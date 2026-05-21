'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid2';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import Skeleton from '@mui/material/Skeleton';
import Snackbar from '@mui/material/Snackbar';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SaveIcon from '@mui/icons-material/Save';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import LockResetIcon from '@mui/icons-material/LockReset';

import { DashboardLayout } from '@/components/templates/DashboardLayout';
import { getAgentById, updateAgent } from '@/services/agentService';
import { getDashboardStats } from '@/services/submissionService';
import { updateAgentPasswordAction } from '../actions';
import type { AgentProfile, DashboardStats } from '@/types';
import { formatDate } from '@/lib/utils';

export default function AgentDetailPage() {
  const params = useParams();
  const router = useRouter();

  const [agent, setAgent] = useState<AgentProfile | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [snack, setSnack] = useState('');

  // Editable fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    if (!params.id) return;
    let cancelled = false;
    (async () => {
      try {
        const agentData = await getAgentById(params.id as string);
        if (cancelled || !agentData) return;
        setAgent(agentData);
        setFullName(agentData.full_name);
        setPhone(agentData.phone ?? '');
        setCompany(agentData.company ?? '');
        setLicenseNumber(agentData.license_number ?? '');

        getDashboardStats(agentData.agent_code)
          .then((s) => { if (!cancelled) setStats(s); })
          .catch((err) => console.error('Agent stats error', err));
      } catch (err) {
        console.error('Agent detail load error', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  const handleSave = async () => {
    if (!agent) return;
    setSaving(true);
    try {
      await updateAgent(agent.id, {
        full_name: fullName,
        phone: phone || null,
        company: company || null,
        license_number: licenseNumber || null,
      });
      setAgent((a) => a ? { ...a, full_name: fullName, phone, company, license_number: licenseNumber } : a);
      setSnack('Dados salvos com sucesso!');
    } catch {
      setSnack('Erro ao salvar');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!agent || newPassword.length < 6) {
      setSnack('A senha precisa ter no mínimo 6 caracteres');
      return;
    }
    setChangingPassword(true);
    const result = await updateAgentPasswordAction(agent.id, newPassword);
    setChangingPassword(false);
    if (result.success) {
      setNewPassword('');
      setSnack('Senha alterada com sucesso!');
    } else {
      setSnack(`Erro: ${result.error}`);
    }
  };

  const copyFormLink = () => {
    if (!agent) return;
    const url = `${window.location.origin}/formulario?agent=${agent.agent_code}`;
    navigator.clipboard.writeText(url);
    setSnack('Link copiado!');
  };

  return (
    <DashboardLayout title="Editar Corretor" subtitle="Dados e configurações do corretor">
      <Box sx={{ maxWidth: 800, mx: 'auto' }}>
        {/* Back */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
          <IconButton onClick={() => router.back()} size="small" sx={{ color: '#64748b', '&:hover': { color: '#3b82f6' } }}>
            <ArrowBackIcon fontSize="small" />
          </IconButton>
          <Typography variant="body2" sx={{ color: '#64748b' }}>Voltar para corretores</Typography>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} variant="rounded" height={130} sx={{ bgcolor: '#1a2236' }} />)}
          </Box>
        ) : !agent ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" sx={{ color: '#475569' }}>Corretor não encontrado</Typography>
          </Box>
        ) : (
          <Grid container spacing={2}>
            {/* Header */}
            <Grid size={12}>
              <Card>
                <CardContent sx={{ p: 2.5 }}>
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                    <Avatar sx={{ width: 56, height: 56, background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)', fontSize: '1.2rem', fontWeight: 700 }}>
                      {agent.full_name.slice(0, 2).toUpperCase()}
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" sx={{ color: '#f1f5f9', fontWeight: 700 }}>{agent.full_name}</Typography>
                      <Typography variant="caption" sx={{ color: '#64748b' }}>{agent.email}</Typography>
                      <Box sx={{ display: 'flex', gap: 0.75, mt: 0.75, flexWrap: 'wrap' }}>
                        <Chip label={agent.agent_code} size="small" sx={{ fontSize: '0.72rem', backgroundColor: 'rgba(59,130,246,0.1)', color: '#60a5fa', fontWeight: 600 }} />
                        <Chip label={agent.role === 'admin' ? 'Admin' : 'Corretor'} size="small" sx={{ fontSize: '0.72rem', backgroundColor: agent.role === 'admin' ? 'rgba(139,92,246,0.15)' : 'rgba(34,197,94,0.15)', color: agent.role === 'admin' ? '#a78bfa' : '#22c55e', fontWeight: 600 }} />
                        <Chip label={agent.is_active ? 'Ativo' : 'Inativo'} size="small" sx={{ fontSize: '0.72rem', backgroundColor: agent.is_active ? 'rgba(34,197,94,0.1)' : 'rgba(100,116,139,0.1)', color: agent.is_active ? '#22c55e' : '#64748b', fontWeight: 600 }} />
                        <Typography variant="caption" sx={{ color: '#475569', alignSelf: 'center' }}>Cadastrado em {formatDate(agent.created_at)}</Typography>
                      </Box>
                    </Box>

                    {/* Link do formulário */}
                    <Button
                      variant="outlined" size="small" startIcon={<ContentCopyIcon />}
                      onClick={copyFormLink}
                      sx={{ textTransform: 'none', fontSize: '0.8rem' }}
                    >
                      Copiar link do formulário
                    </Button>
                  </Box>

                  {/* Mini stats */}
                  {stats && (
                    <Box sx={{ display: 'flex', gap: 3, mt: 2, pt: 2, borderTop: '1px solid rgba(59,130,246,0.08)', flexWrap: 'wrap' }}>
                      {[
                        { label: 'Total de leads', value: stats.total },
                        { label: 'Qualificados', value: stats.qualified, color: '#22c55e' },
                        { label: 'Convertidos', value: stats.converted, color: '#06b6d4' },
                        { label: 'Score médio', value: stats.avgScore },
                      ].map((s) => (
                        <Box key={s.label}>
                          <Typography variant="h6" sx={{ color: s.color ?? '#f1f5f9', fontWeight: 700, lineHeight: 1 }}>{s.value}</Typography>
                          <Typography variant="caption" sx={{ color: '#64748b' }}>{s.label}</Typography>
                        </Box>
                      ))}
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Edit Profile */}
            <Grid size={{ xs: 12, md: 8 }}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle2" sx={{ color: '#94a3b8', mb: 2, fontWeight: 600 }}>Dados do Perfil</Typography>
                  <Grid container spacing={1.5}>
                    <Grid size={12}>
                      <TextField fullWidth size="small" label="Nome completo" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField fullWidth size="small" label="Telefone / WhatsApp" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+55 11 99999-9999" />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField fullWidth size="small" label="Empresa / Imobiliária" value={company} onChange={(e) => setCompany(e.target.value)} />
                    </Grid>
                    <Grid size={12}>
                      <TextField fullWidth size="small" label="Número de licença (CRECI)" value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} />
                    </Grid>
                  </Grid>
                  <Button
                    variant="contained" startIcon={<SaveIcon />} onClick={handleSave} disabled={saving}
                    sx={{ mt: 2, textTransform: 'none' }}
                  >
                    {saving ? 'Salvando...' : 'Salvar dados'}
                  </Button>
                </CardContent>
              </Card>
            </Grid>

            {/* Change Password */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 2 }}>
                    <LockResetIcon sx={{ fontSize: 18, color: '#64748b' }} />
                    <Typography variant="subtitle2" sx={{ color: '#94a3b8', fontWeight: 600 }}>Alterar Senha</Typography>
                  </Box>
                  <TextField
                    fullWidth size="small" label="Nova senha" type="password"
                    value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                    helperText="Mínimo 6 caracteres"
                    sx={{ mb: 1.5 }}
                  />
                  <Button
                    variant="outlined" fullWidth size="small"
                    onClick={handleChangePassword}
                    disabled={changingPassword || newPassword.length < 6}
                    sx={{ textTransform: 'none' }}
                  >
                    {changingPassword ? 'Alterando...' : 'Alterar senha'}
                  </Button>
                </CardContent>
              </Card>
            </Grid>

            {/* Form link info */}
            <Grid size={12}>
              <Card sx={{ border: '1px solid rgba(59,130,246,0.15)' }}>
                <CardContent>
                  <Typography variant="subtitle2" sx={{ color: '#94a3b8', mb: 1.5, fontWeight: 600 }}>Link do Formulário</Typography>
                  <Box sx={{ backgroundColor: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.15)', borderRadius: 1.5, p: 1.5, display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                    <Typography variant="body2" sx={{ color: '#60a5fa', fontFamily: 'monospace', wordBreak: 'break-all', flex: 1 }}>
                      {typeof window !== 'undefined' ? `${window.location.origin}/formulario?agent=${agent.agent_code}` : `/formulario?agent=${agent.agent_code}`}
                    </Typography>
                    <IconButton size="small" onClick={copyFormLink} sx={{ color: '#64748b' }}>
                      <ContentCopyIcon fontSize="small" />
                    </IconButton>
                  </Box>
                  <Typography variant="caption" sx={{ color: '#475569', mt: 1, display: 'block' }}>
                    O corretor pode adicionar o imóvel com: <code style={{ color: '#60a5fa' }}>?agent={agent.agent_code}&imovel=URL_DO_IMOVEL</code>
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </Box>
      <Snackbar open={!!snack} autoHideDuration={3000} onClose={() => setSnack('')} message={snack} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} />
    </DashboardLayout>
  );
}
