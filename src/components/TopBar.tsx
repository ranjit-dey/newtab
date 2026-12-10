import React, { useState } from 'react';
import {
  Badge,
  Box,
  Button,
  IconButton,
  Popover,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import WbSunnyRoundedIcon from '@mui/icons-material/WbSunnyRounded';
import CloudRoundedIcon from '@mui/icons-material/CloudRounded';
import GrainRoundedIcon from '@mui/icons-material/GrainRounded';
import AcUnitRoundedIcon from '@mui/icons-material/AcUnitRounded';
import ThunderstormRoundedIcon from '@mui/icons-material/ThunderstormRounded';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import ViewAgendaRoundedIcon from '@mui/icons-material/ViewAgendaRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import RestoreFromTrashRoundedIcon from '@mui/icons-material/RestoreFromTrashRounded';
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded';
import NotificationsOffRoundedIcon from '@mui/icons-material/NotificationsOffRounded';
import PaletteOutlinedIcon from '@mui/icons-material/PaletteOutlined';
import { useApp } from '../context/AppContext';
import { useNotify } from '../context/NotificationContext';
import { describeWmoCode } from '../services/weather';
import { GoogleAppsLauncher } from './GoogleAppsLauncher';

function renderWeatherIcon(code = 1) {
  if (code === 0) return <WbSunnyRoundedIcon sx={{ fontSize: 18 }} />;
  if (code >= 95) return <ThunderstormRoundedIcon sx={{ fontSize: 18 }} />;
  if (code >= 71 && code <= 77) return <AcUnitRoundedIcon sx={{ fontSize: 18 }} />;
  if (code >= 51) return <GrainRoundedIcon sx={{ fontSize: 18 }} />;
  return <CloudRoundedIcon sx={{ fontSize: 18 }} />;
}

export const TopBar: React.FC = () => {
  const {
    settings,
    weather,
    setCityPickerOpen,
    privacyBlur,
    togglePrivacyBlur,
    compactMode,
    toggleCompactMode,
    trash,
    restoreTrash,
    emptyTrash,
    openSettingsTab
  } = useApp();

  const { history, unreadCount, dnd, toggleDnd, markAllRead, clearHistory } = useNotify();
  const [trashAnchor, setTrashAnchor] = useState<HTMLElement | null>(null);
  const [notifAnchor, setNotifAnchor] = useState<HTMLElement | null>(null);

  return (
    <Box
      component="header"
      sx={{
        width: '100%',
        px: { xs: 2, md: 3.5 },
        pt: 2.25,
        pb: 0.75,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1.5,
        zIndex: 30
      }}
    >
      {/* Left: M3 Expressive Weather Capsule */}
      <Box>
        {settings.showWeather && (
          <Tooltip
            title={
              weather
                ? `${describeWmoCode(weather.code)} • Feels like ${weather.feelsLike}${weather.unit} • Humidity ${weather.humidity}%`
                : 'Click to set location'
            }
          >
            <Box
              onClick={() => setCityPickerOpen(true)}
              sx={(theme) => ({
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1.25,
                pl: 0.75,
                pr: 2,
                height: 44,
                borderRadius: '999px',
                cursor: 'pointer',
                bgcolor: theme.md3.surfaceContainerLow,
                border: theme.md3.blurEnabled ? `1px solid ${theme.md3.outlineVariant}` : 'none',
                backdropFilter: theme.md3.blurEnabled ? 'blur(24px)' : 'none',
                transition: 'background-color 0.18s ease, transform 0.18s cubic-bezier(0.2, 0, 0, 1)',
                '&:hover': {
                  bgcolor: theme.md3.surfaceContainerHigh,
                  transform: 'translateY(-1px)'
                }
              })}
            >
              <Box
                sx={(theme) => ({
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  bgcolor: theme.md3.primaryContainer,
                  color: theme.md3.onPrimaryContainer,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                })}
              >
                {renderWeatherIcon(weather?.code)}
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.85 }}>
                <Typography sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }} variant="body2">
                  {weather ? `${weather.temp}${weather.unit}` : '--°'}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                  {weather?.city || 'Set city'}
                </Typography>
              </Box>
            </Box>
          </Tooltip>
        )}
      </Box>

      {/* Right: M3 Connected Controls + Chrome Gmail/Images/Apps + Avatar */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
          <Tooltip title={privacyBlur ? 'Disable Privacy Blur' : 'Privacy Mode (Blur Bookmarks)'}>
            <Box
              component="button"
              type="button"
              onClick={togglePrivacyBlur}
              sx={(theme) => ({
                height: 40,
                px: 1.4,
                border: 'none',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: privacyBlur ? '999px' : '20px 8px 8px 20px',
                bgcolor: privacyBlur ? theme.md3.secondaryContainer : theme.md3.surfaceContainerLow,
                color: privacyBlur ? theme.md3.onSecondaryContainer : 'text.primary',
                transition: 'all 0.18s cubic-bezier(0.2, 0, 0, 1)',
                '&:hover': { bgcolor: privacyBlur ? theme.md3.secondaryContainer : theme.md3.surfaceContainerHigh }
              })}
            >
              {privacyBlur ? <VisibilityOffRoundedIcon fontSize="small" /> : <VisibilityRoundedIcon fontSize="small" />}
            </Box>
          </Tooltip>

          <Tooltip title={compactMode ? 'Standard Card Density' : 'Compact Cards'}>
            <Box
              component="button"
              type="button"
              onClick={toggleCompactMode}
              sx={(theme) => ({
                height: 40,
                px: 1.4,
                border: 'none',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: compactMode ? '999px' : '8px',
                bgcolor: compactMode ? theme.md3.secondaryContainer : theme.md3.surfaceContainerLow,
                color: compactMode ? theme.md3.onSecondaryContainer : 'text.primary',
                transition: 'all 0.18s cubic-bezier(0.2, 0, 0, 1)',
                '&:hover': { bgcolor: compactMode ? theme.md3.secondaryContainer : theme.md3.surfaceContainerHigh }
              })}
            >
              <ViewAgendaRoundedIcon fontSize="small" />
            </Box>
          </Tooltip>

          <Tooltip title="Trash & Recovery">
            <Box
              component="button"
              type="button"
              onClick={(e) => setTrashAnchor(e.currentTarget)}
              sx={(theme) => ({
                height: 40,
                px: 1.4,
                border: 'none',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '8px',
                bgcolor: theme.md3.surfaceContainerLow,
                color: 'text.primary',
                transition: 'all 0.18s cubic-bezier(0.2, 0, 0, 1)',
                '&:hover': { bgcolor: theme.md3.surfaceContainerHigh }
              })}
            >
              <Badge badgeContent={trash.length} color="primary" max={9}>
                <DeleteOutlineRoundedIcon fontSize="small" />
              </Badge>
            </Box>
          </Tooltip>

          <Tooltip title="Notification Center">
            <Box
              component="button"
              type="button"
              onClick={(e) => {
                setNotifAnchor(e.currentTarget);
                markAllRead();
              }}
              sx={(theme) => ({
                height: 40,
                px: 1.4,
                border: 'none',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: dnd ? '999px' : '8px 20px 20px 8px',
                bgcolor: dnd ? theme.md3.tertiaryContainer : theme.md3.surfaceContainerLow,
                color: dnd ? theme.md3.onTertiaryContainer : 'text.primary',
                transition: 'all 0.18s cubic-bezier(0.2, 0, 0, 1)',
                '&:hover': { bgcolor: dnd ? theme.md3.tertiaryContainer : theme.md3.surfaceContainerHigh }
              })}
            >
              <Badge badgeContent={unreadCount} color="primary" max={9}>
                {dnd ? <NotificationsOffRoundedIcon fontSize="small" /> : <NotificationsRoundedIcon fontSize="small" />}
              </Badge>
            </Box>
          </Tooltip>
        </Box>

        <IconButton
          onClick={() => openSettingsTab(0)}
          sx={(theme) => ({
            display: { xs: 'inline-flex', md: 'none' },
            width: 40,
            height: 40,
            bgcolor: theme.md3.surfaceContainerLow
          })}
        >
          <PaletteOutlinedIcon fontSize="small" />
        </IconButton>

        <GoogleAppsLauncher />
      </Box>

      {/* Trash Popover */}
      <Popover
        open={Boolean(trashAnchor)}
        anchorEl={trashAnchor}
        onClose={() => setTrashAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{ mt: 1 }}
      >
        <Box sx={{ width: 320, maxHeight: 380, display: 'flex', flexDirection: 'column', p: 1.5 }}>
          <Box sx={{ px: 1, py: 0.75, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography sx={{ fontWeight: 700 }} variant="subtitle2">
              Trash &amp; Recovery
            </Typography>
            {trash.length > 0 && (
              <Button size="small" onClick={emptyTrash}>
                Empty
              </Button>
            )}
          </Box>
          <Stack spacing={0.75} sx={{ mt: 0.75, overflowY: 'auto', maxHeight: 300 }}>
            {trash.length === 0 ? (
              <Typography variant="caption" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                Trash is empty
              </Typography>
            ) : (
              trash.map((entry, idx) => (
                <Box
                  key={`${entry.deletedAt}_${idx}`}
                  sx={(theme) => ({
                    p: 1.25,
                    borderRadius: '18px',
                    bgcolor: theme.md3.surfaceContainer,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1
                  })}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 600, display: 'block' }} variant="caption" noWrap>
                      {entry.kind === 'board' ? `Board: ${(entry.item as { title: string }).title}` : (entry.item as { title: string }).title}
                    </Typography>
                    <Typography sx={{ display: 'block', fontSize: 10 }} variant="caption" color="text.secondary" noWrap>
                      {entry.kind === 'board' ? 'Board' : (entry.item as { url: string }).url}
                    </Typography>
                  </Box>
                  <Button
                    size="small"
                    startIcon={<RestoreFromTrashRoundedIcon fontSize="small" />}
                    onClick={() => restoreTrash(idx)}
                    sx={(theme) => ({
                      bgcolor: theme.md3.secondaryContainer,
                      color: theme.md3.onSecondaryContainer
                    })}
                  >
                    Restore
                  </Button>
                </Box>
              ))
            )}
          </Stack>
        </Box>
      </Popover>

      {/* Notification Center Popover */}
      <Popover
        open={Boolean(notifAnchor)}
        anchorEl={notifAnchor}
        onClose={() => setNotifAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{ mt: 1 }}
      >
        <Box sx={{ width: 340, maxHeight: 400, display: 'flex', flexDirection: 'column', p: 1.5 }}>
          <Box sx={{ px: 1, py: 0.75, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography sx={{ fontWeight: 700 }} variant="subtitle2">
              Notifications
            </Typography>
            <Box sx={{ display: 'flex', gap: 0.75 }}>
              <Button
                size="small"
                onClick={toggleDnd}
                sx={(theme) => ({
                  bgcolor: dnd ? theme.md3.tertiaryContainer : theme.md3.surfaceContainer,
                  color: dnd ? theme.md3.onTertiaryContainer : 'text.primary'
                })}
              >
                {dnd ? 'Muted' : 'DND'}
              </Button>
              <Button size="small" onClick={clearHistory}>
                Clear
              </Button>
            </Box>
          </Box>
          <Stack spacing={0.75} sx={{ mt: 0.75, overflowY: 'auto', maxHeight: 310 }}>
            {history.length === 0 ? (
              <Typography variant="caption" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
                You&apos;re all caught up
              </Typography>
            ) : (
              history.map((item) => (
                <Box
                  key={item.id}
                  sx={(theme) => ({
                    p: 1.35,
                    borderRadius: '18px',
                    bgcolor: theme.md3.surfaceContainer
                  })}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                    <Typography sx={{ fontWeight: 700 }} variant="caption">
                      {item.title}
                    </Typography>
                    <Typography sx={{ fontSize: 10 }} variant="caption" color="text.secondary">
                      {new Date(item.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Typography>
                  </Box>
                  {item.message && (
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
                      {item.message}
                    </Typography>
                  )}
                </Box>
              ))
            )}
          </Stack>
        </Box>
      </Popover>
    </Box>
  );
};
