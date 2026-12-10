import React from 'react';
import { Box, IconButton, Paper, Tooltip, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import PeopleRoundedIcon from '@mui/icons-material/PeopleRounded';
import PeopleOutlineRoundedIcon from '@mui/icons-material/PeopleOutlineRounded';
import TimerRoundedIcon from '@mui/icons-material/TimerRounded';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import MusicNoteRoundedIcon from '@mui/icons-material/MusicNoteRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import PaletteOutlinedIcon from '@mui/icons-material/PaletteOutlined';
import { useApp, type NexusTabKey } from '../context/AppContext';

interface RailNavItem {
  id: 'home' | NexusTabKey;
  label: string;
  activeIcon: React.ReactNode;
  idleIcon: React.ReactNode;
}

const RAIL_ITEMS: RailNavItem[] = [
  {
    id: 'home',
    label: 'Home',
    activeIcon: <HomeRoundedIcon sx={{ fontSize: 20 }} />,
    idleIcon: <HomeOutlinedIcon sx={{ fontSize: 20 }} />
  },
  {
    id: 'pulse',
    label: 'Pulse',
    activeIcon: <PeopleRoundedIcon sx={{ fontSize: 20 }} />,
    idleIcon: <PeopleOutlineRoundedIcon sx={{ fontSize: 20 }} />
  },
  {
    id: 'focus',
    label: 'Focus',
    activeIcon: <TimerRoundedIcon sx={{ fontSize: 20 }} />,
    idleIcon: <TimerOutlinedIcon sx={{ fontSize: 20 }} />
  },
  {
    id: 'todos',
    label: 'Tasks',
    activeIcon: <CheckCircleRoundedIcon sx={{ fontSize: 20 }} />,
    idleIcon: <CheckCircleOutlineRoundedIcon sx={{ fontSize: 20 }} />
  },
  {
    id: 'notes',
    label: 'Notes',
    activeIcon: <DescriptionRoundedIcon sx={{ fontSize: 20 }} />,
    idleIcon: <DescriptionOutlinedIcon sx={{ fontSize: 20 }} />
  },
  {
    id: 'sounds',
    label: 'Sounds',
    activeIcon: <MusicNoteRoundedIcon sx={{ fontSize: 20 }} />,
    idleIcon: <MusicNoteRoundedIcon sx={{ fontSize: 20 }} />
  }
];

export const M3NavigationRail: React.FC = () => {
  const {
    settings,
    resolvedMode,
    updateSettings,
    deckOpen,
    setDeckOpen,
    activeNexusTab,
    setActiveNexusTab,
    openAddLinkModal,
    openSettingsTab,
    setPaletteOpen
  } = useApp();

  const isSelected = (id: RailNavItem['id']) => {
    if (id === 'home') return !deckOpen || !settings.showLocalFriend;
    return settings.showLocalFriend && deckOpen && activeNexusTab === id;
  };

  const handleNavClick = (id: RailNavItem['id']) => {
    if (id === 'home') {
      setDeckOpen(false);
    } else {
      setActiveNexusTab(id);
    }
  };

  const visibleItems = settings.showLocalFriend ? RAIL_ITEMS : RAIL_ITEMS.slice(0, 1);

  return (
    <>
      <Paper
        component="nav"
        aria-label="Material Navigation Rail"
        sx={(theme) => ({
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: 84,
          py: 2.5,
          px: 1,
          borderRadius: 0,
          borderRight: 'none',
          borderTop: 'none',
          borderBottom: 'none',
          borderLeft: `1px solid ${theme.md3.outlineVariant}`,
          bgcolor: theme.md3.surfaceContainerLow,
          zIndex: 35
        })}
      >
        {/* Top: Official M3 Large Squircle FAB */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2.5 }}>
          <Tooltip title="Add Quick Shortcut" placement="left">
            <Box
              component="button"
              type="button"
              onClick={() => openAddLinkModal()}
              sx={(theme) => ({
                width: 56,
                height: 56,
                borderRadius: '18px',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: theme.md3.primaryContainer,
                color: theme.md3.onPrimaryContainer,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.16)',
                transition: 'transform 0.18s cubic-bezier(0.2, 0, 0, 1), border-radius 0.18s ease',
                '&:hover': {
                  transform: 'scale(1.04)',
                  borderRadius: '14px'
                }
              })}
            >
              <AddRoundedIcon sx={{ fontSize: 24 }} />
            </Box>
          </Tooltip>

          {/* Middle: M3 Navigation Rail Destinations with 56x32 Pill Indicator */}
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
            {visibleItems.map((item) => {
              const selected = isSelected(item.id);
              return (
                <Box
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 0.45,
                    cursor: 'pointer',
                    userSelect: 'none',
                    '&:hover .m3-rail-pill': {
                      opacity: 0.92
                    }
                  }}
                >
                  <Box
                    className="m3-rail-pill"
                    sx={(theme) => ({
                      width: 56,
                      height: 32,
                      borderRadius: '999px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: selected ? theme.md3.secondaryContainer : 'transparent',
                      color: selected ? theme.md3.onSecondaryContainer : 'text.secondary',
                      transition: 'background-color 0.18s cubic-bezier(0.2, 0, 0, 1), width 0.18s ease',
                      '&:hover': {
                        bgcolor: selected ? theme.md3.secondaryContainer : theme.md3.surfaceContainerHigh
                      }
                    })}
                  >
                    {selected ? item.activeIcon : item.idleIcon}
                  </Box>
                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: '0.72rem',
                      fontWeight: selected ? 700 : 500,
                      color: selected ? 'text.primary' : 'text.secondary',
                      lineHeight: 1.1
                    }}
                  >
                    {item.label}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        </Box>

        {/* Bottom: Utility Actions */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
          <Tooltip title="Command Palette (Cmd / Ctrl + K)" placement="left">
            <IconButton
              onClick={() => setPaletteOpen(true)}
              sx={(theme) => ({
                width: 44,
                height: 44,
                bgcolor: theme.md3.surfaceContainerHigh,
                color: 'text.primary'
              })}
            >
              <SearchRoundedIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Tooltip>

          <Tooltip title={resolvedMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'} placement="left">
            <IconButton
              onClick={() => updateSettings({ themeMode: resolvedMode === 'dark' ? 'light' : 'dark' })}
              sx={{ width: 44, height: 44, color: 'text.secondary' }}
            >
              {resolvedMode === 'dark' ? <LightModeRoundedIcon sx={{ fontSize: 20 }} /> : <DarkModeRoundedIcon sx={{ fontSize: 20 }} />}
            </IconButton>
          </Tooltip>

          <Tooltip title="Material Settings & Wallpaper" placement="left">
            <IconButton
              onClick={() => openSettingsTab(0)}
              sx={(theme) => ({
                width: 44,
                height: 44,
                bgcolor: theme.md3.tertiaryContainer,
                color: theme.md3.onTertiaryContainer
              })}
            >
              <PaletteOutlinedIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Paper>

      {/* Mobile Compact Bottom Navigation Bar */}
      <Paper
        component="nav"
        aria-label="Mobile Navigation Bar"
        sx={(theme) => ({
          display: { xs: 'flex', md: 'none' },
          alignItems: 'center',
          justifyContent: 'space-around',
          position: 'fixed',
          left: 12,
          right: 12,
          bottom: 12,
          height: 62,
          px: 1,
          borderRadius: '999px',
          bgcolor: theme.md3.surfaceContainerHigh,
          zIndex: 35,
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.25)'
        })}
      >
        {visibleItems.map((item) => {
          const selected = isSelected(item.id);
          return (
            <Box
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              sx={(theme) => ({
                width: 48,
                height: 36,
                borderRadius: '999px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                bgcolor: selected ? theme.md3.secondaryContainer : 'transparent',
                color: selected ? theme.md3.onSecondaryContainer : 'text.secondary'
              })}
            >
              {selected ? item.activeIcon : item.idleIcon}
            </Box>
          );
        })}
        <IconButton size="small" onClick={() => setPaletteOpen(true)}>
          <SearchRoundedIcon fontSize="small" />
        </IconButton>
      </Paper>
    </>
  );
};
