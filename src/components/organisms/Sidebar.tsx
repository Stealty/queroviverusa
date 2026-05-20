'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Chip from '@mui/material/Chip';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import DynamicFormIcon from '@mui/icons-material/DynamicForm';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import { useAuth } from '@/lib/providers/AuthProvider';

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  adminOnly?: boolean;
  badge?: string;
}

const navItems: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: DashboardIcon },
  { href: '/dashboard/leads', label: 'Leads', icon: PeopleIcon },
  { href: '/dashboard/form', label: 'Editor de Formulário', icon: DynamicFormIcon, adminOnly: true },
  { href: '/dashboard/agents', label: 'Corretores', icon: ManageAccountsIcon, adminOnly: true },
];

export function Sidebar() {
  const pathname = usePathname();
  const { profile } = useAuth();
  const isAdmin = profile?.role === 'admin';

  const visibleItems = navItems.filter((item) => !item.adminOnly || isAdmin);

  return (
    <Box
      component="aside"
      sx={{
        width: 240,
        minHeight: '100vh',
        backgroundColor: '#0d1526',
        borderRight: '1px solid rgba(59,130,246,0.12)',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
      }}
    >
      {/* Logo */}
      <Box sx={{ p: 3, pb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 36, height: 36, borderRadius: 1.5,
              background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.2rem',
            }}
          >
            🇺🇸
          </Box>
          <Box>
            <Typography variant="subtitle2" sx={{ color: '#f1f5f9', fontWeight: 700, lineHeight: 1.2 }}>
              Quero Viver USA
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748b', fontSize: '0.68rem' }}>
              {isAdmin ? 'Painel Admin' : 'Painel Corretor'}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Divider sx={{ borderColor: 'rgba(59,130,246,0.1)', mx: 2 }} />

      {/* Profile badge */}
      {profile && (
        <Box sx={{ px: 2, py: 1.5 }}>
          <Box
            sx={{
              display: 'flex', alignItems: 'center', gap: 1,
              backgroundColor: 'rgba(59,130,246,0.06)',
              borderRadius: 1.5, p: 1, border: '1px solid rgba(59,130,246,0.1)',
            }}
          >
            <Box
              sx={{
                width: 28, height: 28, borderRadius: '50%',
                background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff', fontWeight: 700, fontSize: '0.65rem', flexShrink: 0,
              }}
            >
              {profile.full_name.slice(0, 2).toUpperCase()}
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="caption" sx={{ color: '#f1f5f9', fontWeight: 600, display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.75rem' }}>
                {profile.full_name.split(' ')[0]}
              </Typography>
              <Typography variant="caption" sx={{ color: '#475569', fontSize: '0.65rem' }}>
                {profile.agent_code}
              </Typography>
            </Box>
            {isAdmin && (
              <Chip
                label="Admin"
                size="small"
                sx={{
                  height: 18, fontSize: '0.6rem', fontWeight: 700,
                  backgroundColor: 'rgba(59,130,246,0.2)', color: '#60a5fa',
                  '& .MuiChip-label': { px: 0.75 },
                }}
              />
            )}
          </Box>
        </Box>
      )}

      <Divider sx={{ borderColor: 'rgba(59,130,246,0.08)', mx: 2 }} />

      {/* Nav */}
      <Box sx={{ flex: 1, py: 2 }}>
        <Typography variant="caption" sx={{ color: '#475569', px: 2.5, mb: 1, display: 'block', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: '0.65rem' }}>
          Navegação
        </Typography>
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === '/dashboard'
              ? pathname === '/dashboard'
              : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href}>
              <Box
                sx={{
                  display: 'flex', alignItems: 'center', gap: 1.5,
                  px: 2.5, py: 1.2, mx: 1.5, mb: 0.5, borderRadius: 1.5,
                  backgroundColor: isActive ? 'rgba(59,130,246,0.15)' : 'transparent',
                  color: isActive ? '#60a5fa' : '#94a3b8',
                  transition: 'all 0.15s ease',
                  cursor: 'pointer',
                  '&:hover': { backgroundColor: 'rgba(59,130,246,0.1)', color: '#93c5fd' },
                }}
              >
                <Icon sx={{ fontSize: 18 }} />
                <Typography variant="body2" sx={{ fontWeight: isActive ? 600 : 400, fontSize: '0.875rem', flex: 1 }}>
                  {item.label}
                </Typography>
                {item.badge && (
                  <Chip label={item.badge} size="small" sx={{ height: 18, fontSize: '0.6rem', backgroundColor: 'rgba(239,68,68,0.2)', color: '#f87171', '& .MuiChip-label': { px: 0.75 } }} />
                )}
                {isActive && (
                  <Box sx={{ width: 4, height: 4, borderRadius: '50%', backgroundColor: '#3b82f6', flexShrink: 0 }} />
                )}
              </Box>
            </Link>
          );
        })}
      </Box>

      <Divider sx={{ borderColor: 'rgba(59,130,246,0.08)', mx: 2 }} />
      <Box sx={{ p: 2 }}>
        <Typography variant="caption" sx={{ color: '#334155', fontSize: '0.7rem' }}>
          v2.0 — Quero Viver USA
        </Typography>
      </Box>
    </Box>
  );
}
