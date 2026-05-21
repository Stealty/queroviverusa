'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid2';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import Snackbar from '@mui/material/Snackbar';
import Tooltip from '@mui/material/Tooltip';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import SaveIcon from '@mui/icons-material/Save';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';

import { DashboardLayout } from '@/components/templates/DashboardLayout';
import {
  getActiveFormConfig,
  updateFormConfig,
  upsertQuestion,
  deleteQuestion,
  reorderQuestions,
  buildEmptyOption,
  buildEmptyQuestion,
} from '@/services/formService';
import type { FormConfig, FormQuestion, FormOption, NextStep } from '@/types';
import { slugify } from '@/lib/utils';
import { useAuth } from '@/lib/providers/AuthProvider';

// ─── Question Editor Dialog ───────────────────────────────────────────────────

interface QuestionEditorProps {
  open: boolean;
  question: Partial<FormQuestion>;
  formConfigId: string;
  questionKeys: string[];
  onClose: () => void;
  onSave: (q: FormQuestion) => void;
}

function QuestionEditorDialog({ open, question, formConfigId, questionKeys, onClose, onSave }: QuestionEditorProps) {
  const [q, setQ] = useState<Partial<FormQuestion>>(question);

  useEffect(() => { setQ(question); }, [question]);

  const updateField = (field: keyof FormQuestion, value: unknown) =>
    setQ((prev) => ({ ...prev, [field]: value }));

  const updateOption = (idx: number, field: keyof FormOption, value: unknown) => {
    const opts = [...(q.options ?? [])];
    opts[idx] = { ...opts[idx], [field]: value };
    updateField('options', opts);
  };

  const addOption = () =>
    updateField('options', [...(q.options ?? []), buildEmptyOption()]);

  const removeOption = (idx: number) =>
    updateField('options', (q.options ?? []).filter((_, i) => i !== idx));

  const handleSave = async () => {
    if (!q.question_text?.trim()) return;
    const key = q.question_key || slugify(q.question_text);
    const saved = await upsertQuestion({
      ...q,
      form_config_id: formConfigId,
      question_key: key,
      question_text: q.question_text,
      order_index: q.order_index ?? 0,
      options: q.options ?? [],
    });
    onSave(saved);
  };

  const routingOptions = [
    { value: 'null', label: '→ Próxima na ordem' },
    ...questionKeys
      .filter((k) => k !== q.question_key)
      .map((k) => ({ value: k, label: `→ ${k}` })),
  ];

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ sx: { backgroundColor: '#111827', border: '1px solid rgba(59,130,246,0.2)' } }}>
      <DialogTitle sx={{ color: '#f1f5f9', fontWeight: 700, pb: 1 }}>
        {q.id ? 'Editar Pergunta' : 'Nova Pergunta'}
      </DialogTitle>
      <DialogContent dividers sx={{ borderColor: 'rgba(59,130,246,0.1)' }}>
        <Grid container spacing={2} sx={{ mt: 0 }}>
          <Grid size={{ xs: 12, md: 8 }}>
            <TextField
              fullWidth size="small" label="Texto da pergunta *"
              value={q.question_text ?? ''}
              onChange={(e) => {
                updateField('question_text', e.target.value);
                if (!q.id) updateField('question_key', slugify(e.target.value));
              }}
              sx={{ mb: 1.5 }}
            />
            <TextField
              fullWidth size="small" label="Subtexto (opcional)"
              value={q.question_subtext ?? ''}
              onChange={(e) => updateField('question_subtext', e.target.value || null)}
              sx={{ mb: 1.5 }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              fullWidth size="small" label="Chave (key)"
              value={q.question_key ?? ''}
              onChange={(e) => updateField('question_key', e.target.value)}
              helperText="ID único usado no banco"
              sx={{ mb: 1.5 }}
            />
            <TextField
              select fullWidth size="small" label="Tipo"
              value={q.question_type ?? 'single_choice'}
              onChange={(e) => updateField('question_type', e.target.value)}
            >
              <MenuItem value="single_choice">Escolha única</MenuItem>
              <MenuItem value="text_input">Texto livre</MenuItem>
              <MenuItem value="number_input">Número</MenuItem>
            </TextField>
          </Grid>
        </Grid>

        {/* Options */}
        {q.question_type !== 'text_input' && q.question_type !== 'number_input' && (
          <Box sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="subtitle2" sx={{ color: '#94a3b8', fontWeight: 600 }}>Opções</Typography>
              <Button size="small" startIcon={<AddIcon />} onClick={addOption} sx={{ textTransform: 'none', fontSize: '0.8rem' }}>
                Adicionar opção
              </Button>
            </Box>
            {(q.options ?? []).length === 0 && (
              <Typography variant="caption" sx={{ color: '#475569' }}>Nenhuma opção. Clique em &quot;Adicionar opção&quot;.</Typography>
            )}
            {(q.options ?? []).map((opt, idx) => (
              <Box key={idx} sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 1.5, p: 1.5, backgroundColor: 'rgba(59,130,246,0.04)', borderRadius: 1.5, border: '1px solid rgba(59,130,246,0.1)' }}>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                  <TextField size="small" label="Emoji" value={opt.emoji ?? ''} onChange={(e) => updateOption(idx, 'emoji', e.target.value)} sx={{ width: 70 }} />
                  <TextField size="small" label="Label *" value={opt.label} onChange={(e) => updateOption(idx, 'label', e.target.value)} sx={{ flex: 2 }} />
                  <TextField size="small" label="Valor" value={opt.value} onChange={(e) => updateOption(idx, 'value', e.target.value)} sx={{ flex: 1 }} />
                  <TextField size="small" label="Score" type="number" value={opt.score} onChange={(e) => updateOption(idx, 'score', Number(e.target.value))} sx={{ width: 75 }} />
                  <TextField
                    select size="small" label="Próxima" value={opt.next_question_key ?? 'null'}
                    onChange={(e) => updateOption(idx, 'next_question_key', e.target.value === 'null' ? null : e.target.value)}
                    sx={{ flex: 1 }}
                  >
                    {routingOptions.map((r) => <MenuItem key={r.value} value={r.value}>{r.label}</MenuItem>)}
                  </TextField>
                  <IconButton size="small" onClick={() => removeOption(idx)} sx={{ color: '#ef4444', mt: 0.25 }}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start', pl: 0.5 }}>
                  <TextField
                    select size="small" label="Feedback"
                    value={opt.feedback_type ?? 'none'}
                    onChange={(e) => {
                      const v = e.target.value;
                      updateOption(idx, 'feedback_type', v === 'none' ? null : v);
                    }}
                    sx={{ width: 140 }}
                    helperText="Mensagem após selecionar"
                  >
                    <MenuItem value="none">Sem feedback</MenuItem>
                    <MenuItem value="success">✅ Sucesso</MenuItem>
                    <MenuItem value="warning">⚠️ Atenção</MenuItem>
                    <MenuItem value="error">❗ Falha</MenuItem>
                  </TextField>
                  <TextField
                    size="small" label="Título do feedback"
                    value={opt.feedback_title ?? ''}
                    onChange={(e) => updateOption(idx, 'feedback_title', e.target.value || null)}
                    disabled={!opt.feedback_type}
                    sx={{ flex: 1 }}
                  />
                  <TextField
                    size="small" label="Mensagem do feedback"
                    value={opt.feedback_message ?? ''}
                    onChange={(e) => updateOption(idx, 'feedback_message', e.target.value || null)}
                    disabled={!opt.feedback_type}
                    multiline maxRows={3}
                    sx={{ flex: 2 }}
                  />
                </Box>
              </Box>
            ))}
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', color: '#64748b' }}>Cancelar</Button>
        <Button variant="contained" onClick={handleSave} sx={{ textTransform: 'none' }}>
          {q.id ? 'Salvar pergunta' : 'Criar pergunta'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ─── Next Steps Editor ────────────────────────────────────────────────────────

function NextStepsEditor({ steps, onChange }: { steps: NextStep[]; onChange: (steps: NextStep[]) => void }) {
  return (
    <Box>
      {steps.map((step, i) => (
        <Box key={i} sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'center' }}>
          <Box sx={{ flex: 1 }}>
            <TextField size="small" fullWidth label={`Passo ${i + 1} — Título`} value={step.title}
              onChange={(e) => {
                const s = [...steps];
                s[i] = { ...s[i], title: e.target.value };
                onChange(s);
              }}
              sx={{ mb: 0.5 }}
            />
            <TextField size="small" fullWidth label="Descrição" value={step.description}
              onChange={(e) => {
                const s = [...steps];
                s[i] = { ...s[i], description: e.target.value };
                onChange(s);
              }}
            />
          </Box>
          <IconButton size="small" onClick={() => onChange(steps.filter((_, j) => j !== i))} sx={{ color: '#ef4444' }}>
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Box>
      ))}
      <Button size="small" startIcon={<AddIcon />} onClick={() => onChange([...steps, { title: '', description: '' }])} sx={{ textTransform: 'none', fontSize: '0.8rem', mt: 0.5 }}>
        Adicionar passo
      </Button>
    </Box>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function FormBuilderPage() {
  const router = useRouter();
  const { profile, loading: authLoading } = useAuth();
  const isAdmin = profile?.role === 'admin';

  const [formConfig, setFormConfig] = useState<FormConfig | null>(null);
  const [questions, setQuestions] = useState<FormQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [snack, setSnack] = useState('');
  const [tab, setTab] = useState(0);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Partial<FormQuestion> | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const config = await getActiveFormConfig();
      if (config) {
        setFormConfig(config);
        setQuestions(config.questions ?? []);
      }
    } catch (err) {
      console.error('Form load error', err);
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

  const handleSaveConfig = async () => {
    if (!formConfig) return;
    setSaving(true);
    try {
      await updateFormConfig(formConfig.id, {
        name: formConfig.name,
        qualified_threshold: formConfig.qualified_threshold,
        qualified_title: formConfig.qualified_title,
        qualified_message: formConfig.qualified_message,
        qualified_cta_label: formConfig.qualified_cta_label,
        qualified_next_steps: formConfig.qualified_next_steps,
        disqualified_title: formConfig.disqualified_title,
        disqualified_message: formConfig.disqualified_message,
        disqualified_next_steps: formConfig.disqualified_next_steps,
      });
      setSnack('Formulário salvo!');
    } catch {
      setSnack('Erro ao salvar');
    } finally {
      setSaving(false);
    }
  };

  const handleQuestionSaved = (saved: FormQuestion) => {
    setQuestions((prev) => {
      const idx = prev.findIndex((q) => q.id === saved.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = saved;
        return updated;
      }
      return [...prev, saved];
    });
    setEditorOpen(false);
    setSnack('Pergunta salva!');
  };

  const handleDeleteQuestion = async (id: string) => {
    await deleteQuestion(id);
    setQuestions((prev) => prev.filter((q) => q.id !== id));
    setDeleteConfirm(null);
    setSnack('Pergunta removida');
  };

  const handleMove = async (idx: number, direction: 'up' | 'down') => {
    const newOrder = [...questions];
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= newOrder.length) return;
    [newOrder[idx], newOrder[swapIdx]] = [newOrder[swapIdx], newOrder[idx]];
    newOrder.forEach((q, i) => (q.order_index = i));
    setQuestions(newOrder);
    if (formConfig) {
      await reorderQuestions(formConfig.id, newOrder.map((q) => q.id));
    }
  };

  const openNewQuestion = () => {
    if (!formConfig) return;
    setEditingQuestion(buildEmptyQuestion(formConfig.id, questions.length));
    setEditorOpen(true);
  };

  const openEditQuestion = (q: FormQuestion) => {
    setEditingQuestion(q);
    setEditorOpen(true);
  };

  const questionKeys = questions.map((q) => q.question_key);

  if (loading) {
    return (
      <DashboardLayout title="Editor de Formulário" subtitle="Configure o formulário dinâmico">
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} variant="rounded" height={120} sx={{ bgcolor: '#1a2236' }} />)}
        </Box>
      </DashboardLayout>
    );
  }

  if (!formConfig) {
    return (
      <DashboardLayout title="Editor de Formulário" subtitle="">
        <Typography sx={{ color: '#475569' }}>Nenhum formulário ativo encontrado.</Typography>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Editor de Formulário" subtitle={`Formulário ativo: ${formConfig.name}`}>
      {/* Actions bar */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Chip label="● Ativo" size="small" sx={{ backgroundColor: 'rgba(34,197,94,0.15)', color: '#22c55e', fontWeight: 600 }} />
        <Button
          variant="contained" startIcon={<SaveIcon />} onClick={handleSaveConfig} disabled={saving}
          sx={{ textTransform: 'none' }}
        >
          {saving ? 'Salvando...' : 'Salvar configurações'}
        </Button>
      </Box>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2, '& .MuiTabs-indicator': { backgroundColor: '#3b82f6' }, '& .MuiTab-root': { textTransform: 'none', color: '#64748b', '&.Mui-selected': { color: '#60a5fa' } } }}>
        <Tab label="Perguntas" />
        <Tab label="Configurações & Mensagens" />
      </Tabs>

      {/* ── Tab: Questions ── */}
      {tab === 0 && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
            <Button variant="outlined" startIcon={<AddIcon />} onClick={openNewQuestion} sx={{ textTransform: 'none' }}>
              Adicionar pergunta
            </Button>
          </Box>

          {questions.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 6, color: '#475569' }}>
              <Typography variant="body2">Nenhuma pergunta ainda.</Typography>
            </Box>
          ) : (
            questions.map((q, idx) => (
              <Card key={q.id} sx={{ mb: 1.5 }}>
                <CardContent sx={{ py: '12px !important', px: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    {/* Order controls */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
                      <IconButton size="small" onClick={() => handleMove(idx, 'up')} disabled={idx === 0} sx={{ color: '#475569', padding: '2px' }}>
                        <ArrowUpwardIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                      <IconButton size="small" onClick={() => handleMove(idx, 'down')} disabled={idx === questions.length - 1} sx={{ color: '#475569', padding: '2px' }}>
                        <ArrowDownwardIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                    </Box>

                    <Box sx={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '0.75rem', flexShrink: 0 }}>
                      {idx + 1}
                    </Box>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" sx={{ color: '#f1f5f9', fontWeight: 600, mb: 0.25 }}>
                        {q.question_text}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', alignItems: 'center' }}>
                        <Chip label={q.question_key} size="small" sx={{ fontSize: '0.65rem', height: 18, backgroundColor: 'rgba(59,130,246,0.1)', color: '#60a5fa', '& .MuiChip-label': { px: 0.75 } }} />
                        <Chip label={q.question_type} size="small" sx={{ fontSize: '0.65rem', height: 18, backgroundColor: 'rgba(100,116,139,0.15)', color: '#94a3b8', '& .MuiChip-label': { px: 0.75 } }} />
                        <Typography variant="caption" sx={{ color: '#475569' }}>{q.options.length} opções</Typography>
                        {q.question_subtext && (
                          <Typography variant="caption" sx={{ color: '#334155', fontStyle: 'italic' }}>— {q.question_subtext}</Typography>
                        )}
                      </Box>
                    </Box>

                    {/* Options preview */}
                    <Box sx={{ display: { xs: 'none', lg: 'flex' }, gap: 0.5, flexWrap: 'wrap', maxWidth: 280 }}>
                      {q.options.slice(0, 4).map((o) => (
                        <Chip
                          key={o.value} label={`${o.emoji ?? ''} ${o.label} (+${o.score})`}
                          size="small"
                          sx={{ fontSize: '0.62rem', height: 18, backgroundColor: 'rgba(59,130,246,0.07)', color: '#64748b', '& .MuiChip-label': { px: 0.75 } }}
                        />
                      ))}
                      {q.options.length > 4 && (
                        <Chip label={`+${q.options.length - 4}`} size="small" sx={{ fontSize: '0.62rem', height: 18, color: '#475569', '& .MuiChip-label': { px: 0.75 } }} />
                      )}
                    </Box>

                    <Box sx={{ display: 'flex', gap: 0.5, flexShrink: 0 }}>
                      <Tooltip title="Editar">
                        <IconButton size="small" onClick={() => openEditQuestion(q)} sx={{ color: '#64748b', '&:hover': { color: '#3b82f6' } }}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Excluir">
                        <IconButton size="small" onClick={() => setDeleteConfirm(q.id)} sx={{ color: '#64748b', '&:hover': { color: '#ef4444' } }}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ))
          )}
        </Box>
      )}

      {/* ── Tab: Settings ── */}
      {tab === 1 && (
        <Grid container spacing={2}>
          {/* General Settings */}
          <Grid size={12}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2" sx={{ color: '#94a3b8', mb: 2, fontWeight: 600 }}>Configurações Gerais</Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 8 }}>
                    <TextField
                      fullWidth size="small" label="Nome do formulário"
                      value={formConfig.name}
                      onChange={(e) => setFormConfig({ ...formConfig, name: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 4 }}>
                    <TextField
                      fullWidth size="small" label="Score mínimo para qualificação (0–100)"
                      type="number"
                      inputProps={{ min: 0, max: 100 }}
                      value={formConfig.qualified_threshold}
                      onChange={(e) => setFormConfig({ ...formConfig, qualified_threshold: Number(e.target.value) })}
                      helperText="Leads com score ≥ este valor são qualificados"
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Qualified Messages */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Card sx={{ height: '100%', border: '1px solid rgba(34,197,94,0.2)' }}>
              <CardContent>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 2 }}>
                  <CheckCircleIcon sx={{ fontSize: 18, color: '#22c55e' }} />
                  <Typography variant="subtitle2" sx={{ color: '#22c55e', fontWeight: 600 }}>Lead Qualificado</Typography>
                </Box>
                <TextField fullWidth size="small" label="Título" value={formConfig.qualified_title} onChange={(e) => setFormConfig({ ...formConfig, qualified_title: e.target.value })} sx={{ mb: 1.5 }} />
                <TextField fullWidth multiline rows={3} size="small" label="Mensagem" value={formConfig.qualified_message} onChange={(e) => setFormConfig({ ...formConfig, qualified_message: e.target.value })} sx={{ mb: 1.5 }} />
                <TextField fullWidth size="small" label="Label do botão CTA" value={formConfig.qualified_cta_label} onChange={(e) => setFormConfig({ ...formConfig, qualified_cta_label: e.target.value })} sx={{ mb: 2 }} />
                <Divider sx={{ mb: 2, borderColor: 'rgba(34,197,94,0.15)' }} />
                <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mb: 1, fontWeight: 600 }}>PRÓXIMOS PASSOS</Typography>
                <NextStepsEditor
                  steps={formConfig.qualified_next_steps}
                  onChange={(steps) => setFormConfig({ ...formConfig, qualified_next_steps: steps })}
                />
              </CardContent>
            </Card>
          </Grid>

          {/* Disqualified Messages */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Card sx={{ height: '100%', border: '1px solid rgba(239,68,68,0.2)' }}>
              <CardContent>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 2 }}>
                  <CancelIcon sx={{ fontSize: 18, color: '#ef4444' }} />
                  <Typography variant="subtitle2" sx={{ color: '#ef4444', fontWeight: 600 }}>Lead Desqualificado</Typography>
                </Box>
                <TextField fullWidth size="small" label="Título" value={formConfig.disqualified_title} onChange={(e) => setFormConfig({ ...formConfig, disqualified_title: e.target.value })} sx={{ mb: 1.5 }} />
                <TextField fullWidth multiline rows={3} size="small" label="Mensagem" value={formConfig.disqualified_message} onChange={(e) => setFormConfig({ ...formConfig, disqualified_message: e.target.value })} sx={{ mb: 2 }} />
                <Divider sx={{ mb: 2, borderColor: 'rgba(239,68,68,0.15)' }} />
                <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mb: 1, fontWeight: 600 }}>PRÓXIMOS PASSOS</Typography>
                <NextStepsEditor
                  steps={formConfig.disqualified_next_steps}
                  onChange={(steps) => setFormConfig({ ...formConfig, disqualified_next_steps: steps })}
                />
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Question Editor Dialog */}
      {editingQuestion && formConfig && (
        <QuestionEditorDialog
          open={editorOpen}
          question={editingQuestion}
          formConfigId={formConfig.id}
          questionKeys={questionKeys}
          onClose={() => setEditorOpen(false)}
          onSave={handleQuestionSaved}
        />
      )}

      {/* Delete Confirm Dialog */}
      <Dialog open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} PaperProps={{ sx: { backgroundColor: '#111827', border: '1px solid rgba(239,68,68,0.2)' } }}>
        <DialogTitle sx={{ color: '#f1f5f9' }}>Confirmar exclusão</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: '#94a3b8' }}>
            Tem certeza que deseja excluir esta pergunta? Esta ação não pode ser desfeita.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteConfirm(null)} sx={{ textTransform: 'none', color: '#64748b' }}>Cancelar</Button>
          <Button onClick={() => handleDeleteQuestion(deleteConfirm!)} color="error" variant="contained" sx={{ textTransform: 'none' }}>Excluir</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={!!snack} autoHideDuration={3000} onClose={() => setSnack('')} message={snack} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} />
    </DashboardLayout>
  );
}
