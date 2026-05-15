'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid2';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import HomeIcon from '@mui/icons-material/Home';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import TaskAltIcon from '@mui/icons-material/TaskAlt';

import { DashboardLayout } from '@/components/templates/DashboardLayout';
import { StatusBadge } from '@/components/atoms/StatusBadge';
import { TemperatureBadge } from '@/components/atoms/TemperatureBadge';
import { ScoreGauge } from '@/components/atoms/ScoreGauge';
import { getLeadById } from '@/services/leads';
import type { Lead } from '@/types';
import { formatDate, getPriorityLabel, getPriorityColor } from '@/lib/utils';

function InfoRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string | null | undefined }) {
  if (!value) return null;
  return (
    <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', mb: 1.5 }}>
      <Box sx={{ width: 32, height: 32, borderRadius: 1, backgroundColor: 'rgba(59,130,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, mt: 0.25 }}>
        <Icon sx={{ fontSize: 16, color: '#3b82f6' }} />
      </Box>
      <Box>
        <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mb: 0.25 }}>{label}</Typography>
        <Typography variant="body2" sx={{ color: '#f1f5f9', fontWeight: 500 }}>{value}</Typography>
      </Box>
    </Box>
  );
}

export default function LeadDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      getLeadById(params.id as string).then((data) => {
        setLead(data);
        setLoading(false);
      });
    }
  }, [params.id]);

  return (
    <DashboardLayout title="Detalhe do Lead" subtitle="Informações completas e recomendações">
      <Box sx={{ maxWidth: 900, mx: 'auto' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
          <IconButton onClick={() => router.back()} size="small" sx={{ color: '#64748b', '&:hover': { color: '#3b82f6' } }}>
            <ArrowBackIcon fontSize="small" />
          </IconButton>
          <Typography variant="body2" sx={{ color: '#64748b' }}>Voltar para lista</Typography>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} variant="rounded" height={160} sx={{ bgcolor: '#1a2236' }} />)}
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
                      {lead.lead_name?.slice(0, 2).toUpperCase() ?? '??'}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="h5" sx={{ color: '#f1f5f9', fontWeight: 700, mb: 0.5 }}>
                        {lead.lead_name}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                        <TemperatureBadge temperature={lead.temperature} size="medium" />
                        <StatusBadge status={lead.status} size="medium" />
                        {lead.priority_flag && (
                          <Chip
                            label={getPriorityLabel(lead.priority_flag)}
                            size="small"
                            sx={{ color: getPriorityColor(lead.priority_flag), backgroundColor: `${getPriorityColor(lead.priority_flag)}18`, border: `1px solid ${getPriorityColor(lead.priority_flag)}33`, fontWeight: 600 }}
                          />
                        )}
                      </Box>
                      <Typography variant="caption" sx={{ color: '#475569', mt: 0.75, display: 'block' }}>
                        Recebido em {formatDate(lead.received_at ?? lead.created_at)}
                      </Typography>
                    </Box>
                    <Box sx={{ textAlign: 'center' }}>
                      <ScoreGauge score={lead.score} size="md" />
                      <Typography variant="caption" sx={{ color: '#64748b', mt: 0.5, display: 'block' }}>Score</Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Contact Info */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="subtitle2" sx={{ color: '#94a3b8', mb: 2, fontWeight: 600 }}>Contato & Localização</Typography>
                  <InfoRow icon={PhoneIcon} label="Telefone" value={lead.lead_phone} />
                  <InfoRow icon={EmailIcon} label="E-mail" value={lead.lead_email} />
                  <InfoRow icon={LocationOnIcon} label="País" value={lead.lead_country} />
                  <InfoRow icon={LocationOnIcon} label="Interesse de localização" value={lead.location_interest} />
                  {lead.language && (
                    <Box sx={{ mt: 1 }}>
                      <Typography variant="caption" sx={{ color: '#64748b' }}>Idioma</Typography>
                      <Box sx={{ mt: 0.5 }}>
                        <Chip label={lead.language} size="small" sx={{ backgroundColor: 'rgba(59,130,246,0.1)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.2)' }} />
                      </Box>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Financial Info */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="subtitle2" sx={{ color: '#94a3b8', mb: 2, fontWeight: 600 }}>Perfil de Investimento</Typography>
                  <InfoRow icon={AttachMoneyIcon} label="Orçamento informado" value={lead.lead_budget_raw} />
                  <InfoRow icon={AttachMoneyIcon} label="Orçamento detectado" value={lead.budget_detected} />
                  <InfoRow icon={HomeIcon} label="Tipo de investimento" value={lead.investment_type} />
                  <InfoRow icon={AccessTimeIcon} label="Prazo" value={lead.lead_timeline_raw} />
                  <InfoRow icon={AccessTimeIcon} label="Urgência" value={lead.urgency} />
                  <InfoRow icon={LocationOnIcon} label="Fonte" value={lead.lead_source} />
                </CardContent>
              </Card>
            </Grid>

            {/* Message */}
            {lead.lead_message && (
              <Grid size={12}>
                <Card>
                  <CardContent>
                    <Typography variant="subtitle2" sx={{ color: '#94a3b8', mb: 1.5, fontWeight: 600 }}>Mensagem do Lead</Typography>
                    <Box sx={{ backgroundColor: 'rgba(59,130,246,0.05)', borderRadius: 1.5, p: 2, border: '1px solid rgba(59,130,246,0.1)' }}>
                      <Typography variant="body2" sx={{ color: '#cbd5e1', lineHeight: 1.7 }}>
                        &ldquo;{lead.lead_message}&rdquo;
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            )}

            {/* AI Summary */}
            {lead.ai_summary && (
              <Grid size={{ xs: 12, md: 6 }}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 1.5 }}>
                      <SmartToyIcon sx={{ fontSize: 16, color: '#8b5cf6' }} />
                      <Typography variant="subtitle2" sx={{ color: '#94a3b8', fontWeight: 600 }}>Análise IA</Typography>
                    </Box>
                    <Typography variant="body2" sx={{ color: '#cbd5e1', lineHeight: 1.7, fontSize: '0.85rem' }}>
                      {lead.ai_summary}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            )}

            {/* Next Action */}
            {lead.next_action && (
              <Grid size={{ xs: 12, md: lead.ai_summary ? 6 : 12 }}>
                <Card sx={{ height: '100%', border: '1px solid rgba(34,197,94,0.2)' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 1.5 }}>
                      <TaskAltIcon sx={{ fontSize: 16, color: '#22c55e' }} />
                      <Typography variant="subtitle2" sx={{ color: '#94a3b8', fontWeight: 600 }}>Próxima Ação Recomendada</Typography>
                    </Box>
                    <Typography variant="body2" sx={{ color: '#cbd5e1', lineHeight: 1.7, fontSize: '0.85rem' }}>
                      {lead.next_action}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            )}

            {/* Notes */}
            {lead.notes && (
              <Grid size={12}>
                <Card>
                  <CardContent>
                    <Typography variant="subtitle2" sx={{ color: '#94a3b8', mb: 1.5, fontWeight: 600 }}>Notas</Typography>
                    <Typography variant="body2" sx={{ color: '#94a3b8' }}>{lead.notes}</Typography>
                  </CardContent>
                </Card>
              </Grid>
            )}

            {/* Metadata */}
            <Grid size={12}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle2" sx={{ color: '#94a3b8', mb: 2, fontWeight: 600 }}>Metadados</Typography>
                  <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {[
                      { label: 'ID', value: lead.id },
                      { label: 'Criado em', value: formatDate(lead.created_at) },
                      { label: 'Atualizado em', value: formatDate(lead.updated_at) },
                      { label: 'Contatado', value: lead.contacted ? '✅ Sim' : '❌ Não' },
                      { label: 'Convertido', value: lead.converted ? '✅ Sim' : '❌ Não' },
                    ].map((m) => (
                      <Box key={m.label}>
                        <Typography variant="caption" sx={{ color: '#475569', display: 'block' }}>{m.label}</Typography>
                        <Typography variant="body2" sx={{ color: '#94a3b8', fontWeight: 500, fontFamily: m.label === 'ID' ? 'monospace' : 'inherit', fontSize: m.label === 'ID' ? '0.72rem' : 'inherit' }}>
                          {m.value}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                  {lead.disqualification_reason && (
                    <>
                      <Divider sx={{ my: 2, borderColor: 'rgba(239,68,68,0.1)' }} />
                      <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mb: 0.5 }}>Motivo de desqualificação</Typography>
                      <Typography variant="body2" sx={{ color: '#ef4444' }}>{lead.disqualification_reason}</Typography>
                    </>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </Box>
    </DashboardLayout>
  );
}
