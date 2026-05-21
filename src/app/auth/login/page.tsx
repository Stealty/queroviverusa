'use client';

import { useState, useTransition } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import { signInAction } from '../actions';

export default function LoginPage() {
  const [error, setError] = useState('');
  const [pending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const result = await signInAction(formData);
      // If the action succeeded it redirected (this line never runs).
      // If it failed, it returned { error }.
      if (result?.error) setError(result.error);
    });
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background:
          'radial-gradient(ellipse at 20% 50%, rgba(29,78,216,0.15) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(59,130,246,0.1) 0%, transparent 50%), #080c18',
        p: 2,
      }}
    >
      <Card
        sx={{
          width: '100%',
          maxWidth: 420,
          backgroundColor: '#111827',
          border: '1px solid rgba(59,130,246,0.2)',
          boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Box
              sx={{
                width: 64, height: 64, borderRadius: 2.5, mx: 'auto', mb: 2,
                background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '2rem',
                boxShadow: '0 8px 24px rgba(59,130,246,0.3)',
              }}
            >
              🇺🇸
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 700, color: '#f1f5f9' }}>
              Quero Viver USA
            </Typography>
            <Typography variant="body2" sx={{ color: '#64748b', mt: 0.5 }}>
              Acesse seu painel de leads
            </Typography>
          </Box>

          {error && (
            <Alert
              severity="error"
              sx={{
                mb: 2,
                backgroundColor: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.3)',
                color: '#fca5a5',
              }}
            >
              {error}
            </Alert>
          )}

          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
          >
            <TextField
              name="email"
              label="E-mail"
              type="email"
              required
              fullWidth
              autoComplete="email"
              disabled={pending}
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: 'rgba(59,130,246,0.05)',
                  '& fieldset': { borderColor: 'rgba(59,130,246,0.2)' },
                  '&:hover fieldset': { borderColor: 'rgba(59,130,246,0.4)' },
                  '&.Mui-focused fieldset': { borderColor: '#3b82f6' },
                },
                '& .MuiInputLabel-root': { color: '#64748b' },
                '& .MuiInputLabel-root.Mui-focused': { color: '#3b82f6' },
                '& .MuiInputBase-input': { color: '#f1f5f9' },
              }}
            />
            <TextField
              name="password"
              label="Senha"
              type="password"
              required
              fullWidth
              autoComplete="current-password"
              disabled={pending}
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: 'rgba(59,130,246,0.05)',
                  '& fieldset': { borderColor: 'rgba(59,130,246,0.2)' },
                  '&:hover fieldset': { borderColor: 'rgba(59,130,246,0.4)' },
                  '&.Mui-focused fieldset': { borderColor: '#3b82f6' },
                },
                '& .MuiInputLabel-root': { color: '#64748b' },
                '& .MuiInputLabel-root.Mui-focused': { color: '#3b82f6' },
                '& .MuiInputBase-input': { color: '#f1f5f9' },
              }}
            />
            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={pending}
              sx={{
                mt: 1, py: 1.5,
                background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)',
                fontWeight: 700, fontSize: '0.95rem',
                boxShadow: '0 4px 16px rgba(59,130,246,0.3)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #1e40af, #2563eb)',
                  boxShadow: '0 8px 24px rgba(59,130,246,0.4)',
                },
                '&:disabled': {
                  background: 'rgba(59,130,246,0.3)',
                  color: 'rgba(255,255,255,0.5)',
                },
              }}
            >
              {pending ? <CircularProgress size={20} sx={{ color: 'white' }} /> : 'Entrar'}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
