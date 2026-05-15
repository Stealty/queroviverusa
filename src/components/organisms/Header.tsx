'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Avatar from '@mui/material/Avatar';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Divider from '@mui/material/Divider';
import LogoutIcon from '@mui/icons-material/Logout';
import { useState } from 'react';
import { useAuth } from '@/lib/providers/AuthProvider';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  const { user, signOut } = useAuth();
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);

  return (
    <Box
      component="header"
      sx={{
        height: 64,
        backgroundColor: '#080c18',
        borderBottom: '1px solid rgba(59,130,246,0.1)',
        display: 'flex',
        alignItems: 'center',
        px: 3,
        gap: 2,
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <Box sx={{ flex: 1 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: '#f1f5f9', lineHeight: 1.2 }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="caption" sx={{ color: '#64748b' }}>
            {subtitle}
          </Typography>
        )}
      </Box>

      <Tooltip title="Perfil">
        <IconButton onClick={(e) => setAnchor(e.currentTarget)} sx={{ p: 0.5 }}>
          <Avatar sx={{ width: 34, height: 34, background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)', fontSize: '0.85rem', fontWeight: 700 }}>
            {user?.email?.[0]?.toUpperCase() ?? 'U'}
          </Avatar>
        </IconButton>
      </Tooltip>

      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        PaperProps={{ sx: { backgroundColor: '#111827', border: '1px solid rgba(59,130,246,0.15)', minWidth: 200 } }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography variant="body2" sx={{ fontWeight: 600, color: '#f1f5f9' }}>
            {user?.email?.split('@')[0]}
          </Typography>
          <Typography variant="caption" sx={{ color: '#64748b' }}>
            {user?.email}
          </Typography>
        </Box>
        <Divider sx={{ borderColor: 'rgba(59,130,246,0.1)' }} />
        <MenuItem
          onClick={signOut}
          sx={{ color: '#ef4444', gap: 1.5, '&:hover': { backgroundColor: 'rgba(239,68,68,0.1)' } }}
        >
          <LogoutIcon sx={{ fontSize: 18 }} />
          <Typography variant="body2">Sair</Typography>
        </MenuItem>
      </Menu>
    </Box>
  );
}
