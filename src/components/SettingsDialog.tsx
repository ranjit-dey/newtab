import React from 'react';
import {
  Box,
  Dialog,
  DialogContent,
  Grow,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import PaletteOutlinedIcon from '@mui/icons-material/PaletteOutlined';
import PaletteRoundedIcon from '@mui/icons-material/PaletteRounded';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import ImageRoundedIcon from '@mui/icons-material/ImageRounded';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import WatchLaterRoundedIcon from '@mui/icons-material/WatchLaterRounded';
import ExploreOutlinedIcon from '@mui/icons-material/ExploreOutlined';
import ExploreRoundedIcon from '@mui/icons-material/ExploreRounded';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import TimerRoundedIcon from '@mui/icons-material/TimerRounded';
import WidgetsOutlinedIcon from '@mui/icons-material/WidgetsOutlined';
import WidgetsRoundedIcon from '@mui/icons-material/WidgetsRounded';
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined';
import LayersRoundedIcon from '@mui/icons-material/LayersRounded';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import FolderRoundedIcon from '@mui/icons-material/FolderRounded';
import { useApp } from '../context/AppContext';
import { AppearanceSection } from './settings/AppearanceSection';
import { WallpaperSection } from './settings/WallpaperSection';
import { ClockHeroSection } from './settings/ClockHeroSection';
import { SearchWeatherSection } from './settings/SearchWeatherSection';
import { TimerSection } from './settings/TimerSection';
import { PagesBoardsSection } from './settings/PagesBoardsSection';
import { DataBackupSection, ModulesSection } from './settings/ModulesDataSection';

const NAV_TABS = [
  { label: 'Appearance', desc: 'Theme, palettes, shapes & blur', icon: <PaletteOutlinedIcon fontSize="small" />, activeIcon: <PaletteRoundedIcon fontSize="small" /> },
  { label: 'Wallpaper', desc: 'Material You backdrops & brightness', icon: <ImageOutlinedIcon fontSize="small" />, activeIcon: <ImageRoundedIcon fontSize="small" /> },
  { label: 'Clock & Hero', desc: 'Watch styles, colors, greeting & format', icon: <AccessTimeOutlinedIcon fontSize="small" />, activeIcon: <WatchLaterRoundedIcon fontSize="small" /> },
  { label: 'Pages & Boards', desc: 'Manage pages, visual boards & links', icon: <LayersOutlinedIcon fontSize="small" />, activeIcon: <LayersRoundedIcon fontSize="small" /> },
  { label: 'Search & Weather', desc: 'Search engines, links & location', icon: <ExploreOutlinedIcon fontSize="small" />, activeIcon: <ExploreRoundedIcon fontSize="small" /> },
  { label: 'Focus Timer', desc: 'Pomodoro intervals & completion chime', icon: <TimerOutlinedIcon fontSize="small" />, activeIcon: <TimerRoundedIcon fontSize="small" /> },
  { label: 'Modules', desc: 'Show or hide dashboard widgets', icon: <WidgetsOutlinedIcon fontSize="small" />, activeIcon: <WidgetsRoundedIcon fontSize="small" /> },
  { label: 'Data & Reset', desc: 'Export archive or restore defaults', icon: <FolderOutlinedIcon fontSize="small" />, activeIcon: <FolderRoundedIcon fontSize="small" /> }
];

export const SettingsDialog: React.FC = () => {
  const { settingsOpen, setSettingsOpen, settingsTab, openSettingsTab } = useApp();
  const currentTab = NAV_TABS[settingsTab] || NAV_TABS[0];

  return (
    <Dialog
      open={settingsOpen}
      onClose={() => setSettingsOpen(false)}
      maxWidth="md"
      fullWidth
      slots={{ transition: Grow }}
      slotProps={{
        paper: {
          sx: (theme) => ({
            height: { xs: '88vh', md: 660 },
            borderRadius: '28px',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            bgcolor: theme.md3.surfaceContainer,
            backdropFilter: theme.md3.blurEnabled ? 'blur(34px) saturate(160%)' : 'none',
            WebkitBackdropFilter: theme.md3.blurEnabled ? 'blur(34px) saturate(160%)' : 'none',
            border: theme.md3.blurEnabled ? `1px solid ${theme.md3.outlineVariant}` : 'none'
          })
        }
      }}
    >
      <DialogContent sx={{ p: 0, display: 'flex', flex: 1, overflow: 'hidden', flexDirection: { xs: 'column', sm: 'row' } }}>
        {/* Left: Official M3 Navigation Drawer Pane */}
        <Box
          sx={(theme) => ({
            width: { xs: '100%', sm: 248 },
            flexShrink: 0,
            bgcolor: theme.md3.blurEnabled ? 'transparent' : theme.md3.surfaceContainerLow,
            p: { xs: 1.5, sm: 2 },
            display: 'flex',
            flexDirection: 'column',
            gap: 1.5
          })}
        >
          <Box sx={{ px: 1.5, pt: 0.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box>
              <Typography sx={{ fontWeight: 700, letterSpacing: '-0.02em' }} variant="h6">
                Settings
              </Typography>
              <Typography variant="caption" color="primary.main" sx={{ fontWeight: 600 }}>
                Material Design 3
              </Typography>
            </Box>
            <IconButton
              onClick={() => setSettingsOpen(false)}
              size="small"
              sx={(theme) => ({
                display: { xs: 'inline-flex', sm: 'none' },
                bgcolor: theme.md3.surfaceContainerHigh
              })}
            >
              <CloseRoundedIcon fontSize="small" />
            </IconButton>
          </Box>

          <List
            disablePadding
            sx={{
              display: 'flex',
              flexDirection: { xs: 'row', sm: 'column' },
              gap: 0.5,
              overflowX: { xs: 'auto', sm: 'visible' }
            }}
          >
            {NAV_TABS.map((tab, idx) => {
              const selected = settingsTab === idx;
              return (
                <ListItemButton
                  key={tab.label}
                  selected={selected}
                  onClick={() => openSettingsTab(idx)}
                  sx={(theme) => ({
                    borderRadius: '999px',
                    minHeight: 46,
                    px: 2,
                    flexShrink: 0,
                    color: selected ? theme.md3.onSecondaryContainer : 'text.secondary',
                    bgcolor: selected ? `${theme.md3.secondaryContainer} !important` : 'transparent',
                    '&:hover': {
                      bgcolor: selected
                        ? `${theme.md3.secondaryContainer} !important`
                        : theme.md3.surfaceContainerHigh
                    }
                  })}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 34,
                      color: 'inherit'
                    }}
                  >
                    {selected ? tab.activeIcon : tab.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={tab.label}
                    slotProps={{
                      primary: {
                        sx: {
                          fontSize: '0.86rem',
                          fontWeight: selected ? 700 : 500
                        }
                      }
                    }}
                  />
                </ListItemButton>
              );
            })}
          </List>
        </Box>

        {/* Right: Elevated M3 Surface Content Area */}
        <Box
          sx={(theme) => ({
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            bgcolor: theme.md3.blurEnabled
              ? theme.palette.mode === 'dark'
                ? 'rgba(0, 0, 0, 0.16)'
                : 'rgba(255, 255, 255, 0.28)'
              : 'background.default',
            borderTopLeftRadius: { sm: '28px' },
            borderBottomLeftRadius: { sm: '28px' }
          })}
        >
          <Box
            sx={{
              px: { xs: 2.5, md: 3.5 },
              pt: { xs: 2, md: 3 },
              pb: 1.5,
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: 2
            }}
          >
            <Box>
              <Typography sx={{ fontWeight: 700, letterSpacing: '-0.02em' }} variant="h5">
                {currentTab.label}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {currentTab.desc}
              </Typography>
            </Box>
            <IconButton
              onClick={() => setSettingsOpen(false)}
              sx={(theme) => ({
                display: { xs: 'none', sm: 'inline-flex' },
                bgcolor: theme.md3.surfaceContainerHigh,
                '&:hover': { bgcolor: theme.md3.secondaryContainer }
              })}
            >
              <CloseRoundedIcon fontSize="small" />
            </IconButton>
          </Box>

          <Box sx={{ flex: 1, overflowY: 'auto', px: { xs: 2.5, md: 3.5 }, pb: 3.5, pt: 1 }}>
            {settingsTab === 0 && <AppearanceSection />}
            {settingsTab === 1 && <WallpaperSection />}
            {settingsTab === 2 && <ClockHeroSection />}
            {settingsTab === 3 && <PagesBoardsSection />}
            {settingsTab === 4 && <SearchWeatherSection />}
            {settingsTab === 5 && <TimerSection />}
            {settingsTab === 6 && <ModulesSection />}
            {settingsTab === 7 && <DataBackupSection />}
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
};
