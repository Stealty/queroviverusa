'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import WhatshotIcon from '@mui/icons-material/Whatshot';
import FlagIcon from '@mui/icons-material/Flag';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: DashboardIcon },
  { href: '/dashboard/leads', label: 'Todos os Leads', icon: PeopleIcon },
  { href: '/dashboard/leads?temperature=hot', label: 'Leads Quentes', icon: WhatshotIcon },
  { href: '/dashboard/leads?priority=URGENT_CONTACT', label: 'Urgentes', icon: FlagIcon },
];

export function Sidebar() {
  const pathname = usePathname();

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
              CRM Dashboard
            </Typography>
          </Box>
        </Box>
      </Box>

      <Divider sx={{ borderColor: 'rgba(59,130,246,0.1)', mx: 2 }} />

      {/* Nav */}
      <Box sx={{ flex: 1, py: 2 }}>
        <Typography variant="caption" sx={{ color: '#475569', px: 2.5, mb: 1, display: 'block', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: '0.65rem' }}>
          Navegação
        </Typography>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href.split('?')[0]));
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
                  '&:hover': {
                    backgroundColor: 'rgba(59,130,246,0.1)',
                    color: '#93c5fd',
                  },
                }}
              >
                <Icon sx={{ fontSize: 18 }} />
                <Typography variant="body2" sx={{ fontWeight: isActive ? 600 : 400, fontSize: '0.875rem' }}>
                  {item.label}
                </Typography>
                {isActive && (
                  <Box sx={{ ml: 'auto', width: 4, height: 4, borderRadius: '50%', backgroundColor: '#3b82f6' }} />
                )}
              </Box>
            </Link>
          );
        })}
      </Box>

      <Divider sx={{ borderColor: 'rgba(59,130,246,0.08)', mx: 2 }} />
      <Box sx={{ p: 2 }}>
        <Typography variant="caption" sx={{ color: '#334155', fontSize: '0.7rem' }}>
          v1.0.0 — Quero Viver USA
        </Typography>
      </Box>
    </Box>
  );
}
