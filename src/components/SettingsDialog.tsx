import React from 'react';
import {
  Box,
  Dialog,
  DialogContent,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import PaletteRoundedIcon from '@mui/icons-material/PaletteRounded';
import WallpaperRoundedIcon from '@mui/icons-material/WallpaperRounded';
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import TimerRoundedIcon from '@mui/icons-material/TimerRounded';
import WidgetsRoundedIcon from '@mui/icons-material/WidgetsRounded';
import StorageRoundedIcon from '@mui/icons-material/StorageRounded';
import { useApp } from '../context/AppContext';
import { AppearanceSection } from './settings/AppearanceSection';
import { WallpaperSection } from './settings/WallpaperSection';
import { ClockHeroSection } from './settings/ClockHeroSection';
import { SearchWeatherSection } from './settings/SearchWeatherSection';
import { TimerSection } from './settings/TimerSection';
import { DataBackupSection, ModulesSection } from './settings/ModulesDataSection';

const NAV_TABS = [
  { label: 'Appearance', icon: <PaletteRoundedIcon fontSize="small" /> },
  { label: 'Wallpaper', icon: <WallpaperRoundedIcon fontSize="small" /> },
  { label: 'Clock & Hero', icon: <ScheduleRoundedIcon fontSize="small" /> },
  { label: 'Search & Weather', icon: <SearchRoundedIcon fontSize="small" /> },
  { label: 'Focus Timer', icon: <TimerRoundedIcon fontSize="small" /> },
  { label: 'Modules', icon: <WidgetsRoundedIcon fontSize="small" /> },
  { label: 'Data & Reset', icon: <StorageRoundedIcon fontSize="small" /> }
];

export const SettingsDialog: React.FC = () => {
  const { settingsOpen, setSettingsOpen, settingsTab, openSettingsTab } = useApp();

  return (
    <Dialog
      open={settingsOpen}
      onClose={() => setSettingsOpen(false)}
      maxWidth="md"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            height: { xs: '88vh', md: 640 },
            borderRadius: 3,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }
        }
      }}
    >
      <Box
        sx={{
          px: 2.5,
          py: 1.75,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Box>
          <Typography sx={{ fontWeight: 700 }} variant="h6">
            Personalize Workspace
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Material Design 3 settings with live visual previews
          </Typography>
        </Box>
        <IconButton onClick={() => setSettingsOpen(false)} size="small">
          <CloseRoundedIcon />
        </IconButton>
      </Box>

      <DialogContent sx={{ p: 0, display: 'flex', flex: 1, overflow: 'hidden', flexDirection: { xs: 'column', sm: 'row' } }}>
        <List
          sx={{
            width: { xs: '100%', sm: 210 },
            flexShrink: 0,
            borderRight: { sm: '1px solid' },
            borderBottom: { xs: '1px solid', sm: 'none' },
            borderColor: 'divider',
            p: 1,
            display: 'flex',
            flexDirection: { xs: 'row', sm: 'column' },
            gap: 0.5,
            overflowX: { xs: 'auto', sm: 'visible' }
          }}
        >
          {NAV_TABS.map((tab, idx) => (
            <ListItemButton
              key={tab.label}
              selected={settingsTab === idx}
              onClick={() => openSettingsTab(idx)}
              sx={{
                borderRadius: 2,
                minHeight: 40,
                px: 1.5,
                flexShrink: 0,
                '&.Mui-selected': {
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  '& .MuiListItemIcon-root': { color: 'primary.contrastText' },
                  '&:hover': { bgcolor: 'primary.main' }
                }
              }}
            >
              <ListItemIcon sx={{ minWidth: 32 }}>{tab.icon}</ListItemIcon>
              <ListItemText primary={tab.label} slotProps={{ primary: { sx: { fontSize: '0.84rem', fontWeight: 600 } } }} />
            </ListItemButton>
          ))}
        </List>

        <Box sx={{ flex: 1, overflowY: 'auto', p: 2.5 }}>
          {settingsTab === 0 && <AppearanceSection />}
          {settingsTab === 1 && <WallpaperSection />}
          {settingsTab === 2 && <ClockHeroSection />}
          {settingsTab === 3 && <SearchWeatherSection />}
          {settingsTab === 4 && <TimerSection />}
          {settingsTab === 5 && <ModulesSection />}
          {settingsTab === 6 && <DataBackupSection />}
        </Box>
      </DialogContent>
    </Dialog>
  );
};
