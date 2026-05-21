'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid2';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import Skeleton from '@mui/material/Skeleton';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import LinearProgress from '@mui/material/LinearProgress';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import Snackbar from '@mui/material/Snackbar';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import HomeIcon from '@mui/icons-material/Home';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import EditNoteIcon from '@mui/icons-material/EditNote';
import SaveIcon from '@mui/icons-material/Save';

import { DashboardLayout } from '@/components/templates/DashboardLayout';
import { ScoreGauge } from '@/components/atoms/ScoreGauge';
import { getSubmissionById, updateSubmissionStatus } from '@/services/submissionService';
import { getFormConfigById } from '@/services/formService';
import type { LeadSubmission, LeadStatus, FormConfig } from '@/types';
import { formatDate, formatRelativeDate, getLeadStatusLabel, getLeadStatusColor, getScoreColor } from '@/lib/utils';

const STATUS_OPTIONS: { value: LeadStatus; label: string }[] = [
  { value: 'new', label: 'Novo' },
  { value: 'contacted', label: 'Contatado' },
  { value: 'converted', label: 'Convertido' },
  { value: 'lost', label: 'Perdido' },
];

function InfoRow({ icon: Icon, label, value, href }: {
  icon: React.ElementType;
  label: string;
  value: string | null | undefined;
  href?: string;
}) {
  if (!value) return null;
  return (
    <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', mb: 1.5 }}>
      <Box sx={{ width: 32, height: 32, borderRadius: 1, backgroundColor: 'rgba(59,130,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon sx={{ fontSize: 16, color: '#3b82f6' }} />
      </Box>
      <Box>
        <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mb: 0.25 }}>{label}</Typography>
        {href ? (
          <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: '#60a5fa', fontSize: '0.875rem', fontWeight: 500, textDecoration: 'none' }}>
            {value} <OpenInNewIcon sx={{ fontSize: 12, verticalAlign: 'middle' }} />
          </a>
        ) : (
          <Typography variant="body2" sx={{ color: '#f1f5f9', fontWeight: 500 }}>{value}</Typography>
        )}
      </Box>
    </Box>
  );
}

export default function LeadDetailPage() {
  const params = useParams();
  const router = useRouter();

  const [lead, setLead] = useState<LeadSubmission | null>(null);
  const [formConfig, setFormConfig] = useState<FormConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<LeadStatus>('new');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [snack, setSnack] = useState('');

  useEffect(() => {
    if (!params.id) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await getSubmissionById(params.id as string);
        if (cancelled || !data) return;
        setLead(data);
        setStatus(data.status);
        setNotes(data.notes ?? '');
        if (data.form_config_id) {
          const config = await getFormConfigById(data.form_config_id);
          if (!cancelled) setFormConfig(config);
        }
      } catch (err) {
        console.error('Lead detail load error', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  const handleSave = async () => {
    if (!lead) return;
    setSaving(true);
    try {
      await updateSubmissionStatus(lead.id, status, notes);
      setSnack('Salvo com sucesso!');
    } catch {
      setSnack('Erro ao salvar');
    } finally {
      setSaving(false);
    }
  };

  const getAnswerLabel = (questionKey: string, value: string): string => {
    if (!formConfig?.questions) return value;
    const q = formConfig.questions.find((q) => q.question_key === questionKey);
    if (!q) return value;
    const opt = q.options.find((o) => o.value === value);
    return opt ? `${opt.emoji ?? ''} ${opt.label}`.trim() : value;
  };

  const getQuestionLabel = (key: string): string => {
    if (!formConfig?.questions) return key;
    return formConfig.questions.find((q) => q.question_key === key)?.question_text ?? key;
  };

  return (
    <DashboardLayout title="Detalhe do Lead" subtitle="Análise completa e gestão do lead">
      <Box sx={{ maxWidth: 960, mx: 'auto' }}>
        {/* Back */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
          <IconButton onClick={() => router.back()} size="small" sx={{ color: '#64748b', '&:hover': { color: '#3b82f6' } }}>
            <ArrowBackIcon fontSize="small" />
          </IconButton>
          <Typography variant="body2" sx={{ color: '#64748b' }}>Voltar para leads</Typography>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} variant="rounded" height={150} sx={{ bgcolor: '#1a2236' }} />)}
          </Box>
        ) : !lead ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" sx={{ color: '#475569' }}>Lead não encontrado</Typography>
          </Box>
        ) : (
          <Grid container spacing={2}>
            {/* Header Card */}
            <Grid size={12}>
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', gap: 2.5, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    <Avatar sx={{ width: 60, height: 60, background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)', fontSize: '1.4rem', fontWeight: 700 }}>
                      {(lead.lead_name ?? '?').slice(0, 2).toUpperCase()}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="h5" sx={{ color: '#f1f5f9', fontWeight: 700, mb: 0.5 }}>
                        {lead.lead_name ?? 'Lead Anônimo'}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                        <Chip
                          label={lead.qualified ? '✓ Qualificado' : '✗ Desqualificado'}
                          size="small"
                          sx={{
                            backgroundColor: lead.qualified ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)',
                            color: lead.qualified ? '#22c55e' : '#ef4444',
                            fontWeight: 700, border: `1px solid ${lead.qualified ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`,
                          }}
                        />
                        <Chip
                          label={getLeadStatusLabel(lead.status)}
                          size="small"
                          sx={{ backgroundColor: `${getLeadStatusColor(lead.status)}18`, color: getLeadStatusColor(lead.status), border: `1px solid ${getLeadStatusColor(lead.status)}33`, fontWeight: 600 }}
                        />
                        <Typography variant="caption" sx={{ color: '#475569' }}>
                          Agente: <strong style={{ color: '#64748b' }}>{lead.agent_id}</strong>
                          {' · '}Enviado {formatRelativeDate(lead.created_at)}
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ textAlign: 'center', flexShrink: 0 }}>
                      <ScoreGauge score={lead.score} size="md" />
                      <Typography variant="caption" sx={{ color: '#64748b', mt: 0.5, display: 'block' }}>Score</Typography>
                    </Box>
                  </Box>

                  {/* Score bar */}
                  <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid rgba(59,130,246,0.08)' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                      <Typography variant="caption" sx={{ color: '#64748b' }}>Score de qualificação</Typography>
                      <Typography variant="caption" sx={{ color: getScoreColor(lead.score), fontWeight: 700 }}>
                        {lead.score}/100
                        {formConfig && ` (mínimo: ${formConfig.qualified_threshold})`}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={lead.score}
                      sx={{
                        height: 8, borderRadius: 5,
                        backgroundColor: 'rgba(100,116,139,0.15)',
                        '& .MuiLinearProgress-bar': {
                          background: lead.qualified
                            ? 'linear-gradient(90deg, #16a34a, #22c55e)'
                            : 'linear-gradient(90deg, #b91c1c, #ef4444)',
                          borderRadius: 5,
                        },
                      }}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Contact Info */}
            <Grid size={{ xs: 12, md: 5 }}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="subtitle2" sx={{ color: '#94a3b8', mb: 2, fontWeight: 600 }}>Contato</Typography>
                  <InfoRow icon={PhoneIcon} label="Telefone" value={lead.lead_phone} href={lead.lead_phone ? `tel:${lead.lead_phone}` : undefined} />
                  <InfoRow icon={EmailIcon} label="E-mail" value={lead.lead_email} href={lead.lead_email ? `mailto:${lead.lead_email}` : undefined} />
                  {lead.property_url && (
                    <InfoRow icon={HomeIcon} label="Imóvel de interesse" value="Ver imóvel" href={lead.property_url} />
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Status Management */}
            <Grid size={{ xs: 12, md: 7 }}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <EditNoteIcon sx={{ fontSize: 18, color: '#64748b' }} />
                    <Typography variant="subtitle2" sx={{ color: '#94a3b8', fontWeight: 600 }}>Gestão do Lead</Typography>
                  </Box>
                  <TextField
                    select fullWidth size="small"
                    label="Status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as LeadStatus)}
                    sx={{ mb: 2 }}
                  >
                    {STATUS_OPTIONS.map((o) => (
                      <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    fullWidth multiline rows={3} size="small"
                    label="Notas internas"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Anotações sobre este lead..."
                    sx={{ mb: 2 }}
                  />
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<SaveIcon />}
                    onClick={handleSave}
                    disabled={saving}
                    sx={{ textTransform: 'none' }}
                  >
                    {saving ? 'Salvando...' : 'Salvar alterações'}
                  </Button>
                </CardContent>
              </Card>
            </Grid>

            {/* Answers */}
            {Object.keys(lead.answers).length > 0 && (
              <Grid size={12}>
                <Card>
                  <CardContent>
                    <Typography variant="subtitle2" sx={{ color: '#94a3b8', mb: 2, fontWeight: 600 }}>
                      Respostas do Formulário
                    </Typography>
                    <Grid container spacing={1.5}>
                      {Object.entries(lead.answers).map(([key, value]) => {
                        const q = formConfig?.questions?.find((q) => q.question_key === key);
                        const opt = q?.options.find((o) => o.value === value);
                        return (
                          <Grid key={key} size={{ xs: 12, sm: 6, md: 4 }}>
                            <Box
                              sx={{
                                backgroundColor: 'rgba(59,130,246,0.04)',
                                border: '1px solid rgba(59,130,246,0.1)',
                                borderRadius: 1.5, p: 1.5,
                              }}
                            >
                              <Typography variant="caption" sx={{ color: '#475569', display: 'block', mb: 0.5, lineHeight: 1.3 }}>
                                {getQuestionLabel(key)}
                              </Typography>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="body2" sx={{ color: '#f1f5f9', fontWeight: 600 }}>
                                  {getAnswerLabel(key, value)}
                                </Typography>
                                {opt && (
                                  <Tooltip title={`Score: +${opt.score} pts`}>
                                    <Chip
                                      label={`+${opt.score}`}
                                      size="small"
                                      sx={{
                                        height: 18, fontSize: '0.6rem',
                                        backgroundColor: opt.score >= 10 ? 'rgba(34,197,94,0.15)' : opt.score >= 5 ? 'rgba(245,158,11,0.15)' : 'rgba(239,68,68,0.15)',
                                        color: opt.score >= 10 ? '#22c55e' : opt.score >= 5 ? '#f59e0b' : '#ef4444',
                                        '& .MuiChip-label': { px: 0.75 },
                                      }}
                                    />
                                  </Tooltip>
                                )}
                              </Box>
                            </Box>
                          </Grid>
                        );
                      })}
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            )}

            {/* Metadata */}
            <Grid size={12}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle2" sx={{ color: '#94a3b8', mb: 2, fontWeight: 600 }}>Metadados</Typography>
                  <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                    {[
                      { label: 'ID', value: lead.id.slice(0, 12) + '…' },
                      { label: 'Corretor', value: lead.agent_id },
                      { label: 'Criado em', value: formatDate(lead.created_at) },
                      { label: 'Atualizado', value: formatDate(lead.updated_at) },
                      { label: 'Idioma', value: lead.locale },
                    ].map((m) => (
                      <Box key={m.label}>
                        <Typography variant="caption" sx={{ color: '#475569', display: 'block' }}>{m.label}</Typography>
                        <Typography variant="body2" sx={{ color: '#94a3b8', fontWeight: 500, fontSize: '0.82rem' }}>
                          {m.value ?? '—'}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                  {lead.property_url && (
                    <>
                      <Divider sx={{ my: 1.5, borderColor: 'rgba(59,130,246,0.08)' }} />
                      <Typography variant="caption" sx={{ color: '#64748b' }}>URL do imóvel: </Typography>
                      <a href={lead.property_url} target="_blank" rel="noopener noreferrer" style={{ color: '#60a5fa', fontSize: '0.8rem', wordBreak: 'break-all' }}>
                        {lead.property_url}
                      </a>
                    </>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </Box>

      <Snackbar
        open={!!snack}
        autoHideDuration={3000}
        onClose={() => setSnack('')}
        message={snack}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      />
    </DashboardLayout>
  );
}
