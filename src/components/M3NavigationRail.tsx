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
import LibraryMusicOutlinedIcon from '@mui/icons-material/LibraryMusicOutlined';
import LibraryMusicRoundedIcon from '@mui/icons-material/LibraryMusicRounded';
import NewspaperOutlinedIcon from '@mui/icons-material/NewspaperOutlined';
import NewspaperRoundedIcon from '@mui/icons-material/NewspaperRounded';
import BookmarkRoundedIcon from '@mui/icons-material/BookmarkRounded';
import BookmarkBorderRoundedIcon from '@mui/icons-material/BookmarkBorderRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import { useApp, type NexusTabKey } from '../context/AppContext';

interface RailNavItem {
  id: 'home' | NexusTabKey;
  label: string;
  activeIcon: React.ReactNode;
  idleIcon: React.ReactNode;
}

const ALL_RAIL_ITEMS: RailNavItem[] = [
  { id: 'home', label: 'Home', activeIcon: <HomeRoundedIcon sx={{ fontSize: 19 }} />, idleIcon: <HomeOutlinedIcon sx={{ fontSize: 19 }} /> },
  { id: 'bookmarks', label: 'Saved', activeIcon: <BookmarkRoundedIcon sx={{ fontSize: 19 }} />, idleIcon: <BookmarkBorderRoundedIcon sx={{ fontSize: 19 }} /> },
  { id: 'pulse', label: 'Pulse', activeIcon: <PeopleRoundedIcon sx={{ fontSize: 19 }} />, idleIcon: <PeopleOutlineRoundedIcon sx={{ fontSize: 19 }} /> },
  { id: 'focus', label: 'Focus', activeIcon: <TimerRoundedIcon sx={{ fontSize: 19 }} />, idleIcon: <TimerOutlinedIcon sx={{ fontSize: 19 }} /> },
  { id: 'todos', label: 'Tasks', activeIcon: <CheckCircleRoundedIcon sx={{ fontSize: 19 }} />, idleIcon: <CheckCircleOutlineRoundedIcon sx={{ fontSize: 19 }} /> },
  { id: 'notes', label: 'Notes', activeIcon: <DescriptionRoundedIcon sx={{ fontSize: 19 }} />, idleIcon: <DescriptionOutlinedIcon sx={{ fontSize: 19 }} /> },
  { id: 'sounds', label: 'Sounds', activeIcon: <LibraryMusicRoundedIcon sx={{ fontSize: 19 }} />, idleIcon: <LibraryMusicOutlinedIcon sx={{ fontSize: 19 }} /> },
  { id: 'feed', label: 'Digest', activeIcon: <NewspaperRoundedIcon sx={{ fontSize: 19 }} />, idleIcon: <NewspaperOutlinedIcon sx={{ fontSize: 19 }} /> }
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
    if (id === 'home') return !deckOpen;
    return deckOpen && activeNexusTab === id;
  };

  const handleNavClick = (id: RailNavItem['id']) => {
    if (id === 'home') {
      setDeckOpen(false);
    } else {
      setActiveNexusTab(id);
    }
  };

  const visibleItems = ALL_RAIL_ITEMS.filter((item) => {
    if (item.id === 'home' || item.id === 'bookmarks') return true;
    if (item.id === 'feed') return settings.showNewsFeed;
    return settings.showLocalFriend;
  });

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
          width: 68,
          py: 2,
          px: 0.75,
          borderRadius: 0,
          borderRight: 'none',
          borderTop: 'none',
          borderBottom: 'none',
          borderLeft: `1px solid ${theme.md3.outlineVariant}`,
          bgcolor: theme.md3.surfaceContainerLow,
          zIndex: 35,
          transform: settings.showSidebar ? 'translateX(0)' : 'translateX(100%)',
          opacity: settings.showSidebar ? 1 : 0,
          pointerEvents: settings.showSidebar ? 'auto' : 'none',
          transition: 'transform 280ms cubic-bezier(0.2, 0, 0, 1), opacity 220ms ease'
        })}
      >
        {/* Top: Close Sidebar button + Squircle FAB + Destinations */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
          <Tooltip title="Hide Sidebar" placement="left">
            <IconButton
              size="small"
              onClick={() => {
                setDeckOpen(false);
                updateSettings({ showSidebar: false });
              }}
              sx={(theme) => ({
                width: 34,
                height: 34,
                bgcolor: theme.md3.surfaceContainerHigh,
                color: 'text.secondary',
                '&:hover': { bgcolor: theme.md3.secondaryContainer, color: theme.md3.onSecondaryContainer }
              })}
            >
              <CloseRoundedIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>

          <Tooltip title="Add Quick Shortcut" placement="left">
            <Box
              component="button"
              type="button"
              onClick={() => openAddLinkModal()}
              sx={(theme) => ({
                width: 48,
                height: 48,
                borderRadius: '16px',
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
                  borderRadius: '12px'
                }
              })}
            >
              <AddRoundedIcon sx={{ fontSize: 22 }} />
            </Box>
          </Tooltip>

          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.15 }}>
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
                    gap: 0.3,
                    cursor: 'pointer',
                    userSelect: 'none'
                  }}
                >
                  <Box
                    sx={(theme) => ({
                      width: 48,
                      height: 28,
                      borderRadius: '999px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: selected ? theme.md3.secondaryContainer : 'transparent',
                      color: selected ? theme.md3.onSecondaryContainer : 'text.secondary',
                      transition: 'background-color 0.18s cubic-bezier(0.2, 0, 0, 1)',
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
                      fontSize: '0.68rem',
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
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.85 }}>
          <Tooltip title="Command Palette (Cmd / Ctrl + K)" placement="left">
            <IconButton
              onClick={() => setPaletteOpen(true)}
              sx={(theme) => ({
                width: 38,
                height: 38,
                bgcolor: theme.md3.surfaceContainerHigh,
                color: 'text.primary'
              })}
            >
              <SearchRoundedIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>

          <Tooltip title={resolvedMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'} placement="left">
            <IconButton
              onClick={() => updateSettings({ themeMode: resolvedMode === 'dark' ? 'light' : 'dark' })}
              sx={{ width: 38, height: 38, color: 'text.secondary' }}
            >
              {resolvedMode === 'dark' ? <LightModeRoundedIcon sx={{ fontSize: 18 }} /> : <DarkModeRoundedIcon sx={{ fontSize: 18 }} />}
            </IconButton>
          </Tooltip>

          <Tooltip title="Settings" placement="left">
            <IconButton
              onClick={() => openSettingsTab(0)}
              sx={(theme) => ({
                width: 38,
                height: 38,
                bgcolor: theme.md3.primaryContainer,
                color: theme.md3.onPrimaryContainer,
                '&:hover': { opacity: 0.9 }
              })}
            >
              <SettingsRoundedIcon sx={{ fontSize: 18 }} />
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
          height: 58,
          px: 1,
          borderRadius: '999px',
          bgcolor: theme.md3.surfaceContainerHigh,
          zIndex: 35,
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.25)',
          transform: settings.showSidebar ? 'translateY(0)' : 'translateY(130%)',
          opacity: settings.showSidebar ? 1 : 0,
          pointerEvents: settings.showSidebar ? 'auto' : 'none',
          transition: 'transform 260ms cubic-bezier(0.2, 0, 0, 1), opacity 200ms ease'
        })}
      >
        {visibleItems.map((item) => {
          const selected = isSelected(item.id);
          return (
            <Box
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              sx={(theme) => ({
                width: 42,
                height: 32,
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
