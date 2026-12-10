import React, { useState } from 'react';
import {
  Badge,
  Box,
  Button,
  Fade,
  IconButton,
  Popover,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import ViewAgendaRoundedIcon from '@mui/icons-material/ViewAgendaRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import RestoreFromTrashRoundedIcon from '@mui/icons-material/RestoreFromTrashRounded';
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded';
import NotificationsOffRoundedIcon from '@mui/icons-material/NotificationsOffRounded';
import ViewSidebarRoundedIcon from '@mui/icons-material/ViewSidebarRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import { useApp } from '../context/AppContext';
import { useNotify } from '../context/NotificationContext';
import { describeWmoCode } from '../services/weather';
import { GoogleAppsLauncher } from './GoogleAppsLauncher';
import { WeatherPopover, renderWeatherGlyph } from './WeatherPopover';

export const TopBar: React.FC = () => {
  const {
    settings,
    updateSettings,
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
  const [weatherAnchor, setWeatherAnchor] = useState<HTMLElement | null>(null);
  const [trashAnchor, setTrashAnchor] = useState<HTMLElement | null>(null);
  const [notifAnchor, setNotifAnchor] = useState<HTMLElement | null>(null);

  return (
    <Box
      component="header"
      sx={{
        width: '100%',
        pl: { xs: 2, md: 3.5 },
        pr: { xs: 2, md: '96px' },
        pt: 2,
        pb: 0.75,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1.5,
        zIndex: 30
      }}
    >
      {/* Left: Weather Forecast Pill */}
      <Box>
        {settings.showWeather && (
          <Tooltip
            title={
              weather
                ? `${describeWmoCode(weather.code)} • Click for hourly & 5-day forecast`
                : 'Click for forecast & location'
            }
          >
            <Box
              onClick={(e) => setWeatherAnchor(e.currentTarget)}
              sx={(theme) => ({
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                pl: 0.65,
                pr: 1.75,
                height: 38,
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
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  bgcolor: theme.md3.primaryContainer,
                  color: theme.md3.onPrimaryContainer,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                })}
              >
                {renderWeatherGlyph(weather?.code, 16)}
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75 }}>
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

      {/* Right: Slimmer Connected Toggle Bar + Sidebar Toggle + Google Strip */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
          <Tooltip title={privacyBlur ? 'Disable Privacy Blur' : 'Privacy Mode'}>
            <Box
              component="button"
              type="button"
              onClick={togglePrivacyBlur}
              sx={(theme) => ({
                height: 36,
                px: 1.05,
                border: 'none',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: privacyBlur ? '999px' : '18px 6px 6px 18px',
                bgcolor: privacyBlur ? theme.md3.secondaryContainer : theme.md3.surfaceContainerLow,
                color: privacyBlur ? theme.md3.onSecondaryContainer : 'text.primary',
                transition: 'all 0.18s cubic-bezier(0.2, 0, 0, 1)',
                '&:hover': { bgcolor: privacyBlur ? theme.md3.secondaryContainer : theme.md3.surfaceContainerHigh }
              })}
            >
              {privacyBlur ? <VisibilityOffRoundedIcon sx={{ fontSize: 17 }} /> : <VisibilityRoundedIcon sx={{ fontSize: 17 }} />}
            </Box>
          </Tooltip>

          <Tooltip title={compactMode ? 'Standard Density' : 'Compact Cards'}>
            <Box
              component="button"
              type="button"
              onClick={toggleCompactMode}
              sx={(theme) => ({
                height: 36,
                px: 1.05,
                border: 'none',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: compactMode ? '999px' : '6px',
                bgcolor: compactMode ? theme.md3.secondaryContainer : theme.md3.surfaceContainerLow,
                color: compactMode ? theme.md3.onSecondaryContainer : 'text.primary',
                transition: 'all 0.18s cubic-bezier(0.2, 0, 0, 1)',
                '&:hover': { bgcolor: compactMode ? theme.md3.secondaryContainer : theme.md3.surfaceContainerHigh }
              })}
            >
              <ViewAgendaRoundedIcon sx={{ fontSize: 17 }} />
            </Box>
          </Tooltip>

          <Tooltip title="Trash & Recovery">
            <Box
              component="button"
              type="button"
              onClick={(e) => setTrashAnchor(e.currentTarget)}
              sx={(theme) => ({
                height: 36,
                px: 1.05,
                border: 'none',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '6px',
                bgcolor: theme.md3.surfaceContainerLow,
                color: 'text.primary',
                transition: 'all 0.18s cubic-bezier(0.2, 0, 0, 1)',
                '&:hover': { bgcolor: theme.md3.surfaceContainerHigh }
              })}
            >
              <Badge badgeContent={trash.length} color="primary" max={9}>
                <DeleteOutlineRoundedIcon sx={{ fontSize: 17 }} />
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
                height: 36,
                px: 1.05,
                border: 'none',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: dnd ? '999px' : '6px 18px 18px 6px',
                bgcolor: dnd ? theme.md3.primaryContainer : theme.md3.surfaceContainerLow,
                color: dnd ? theme.md3.onPrimaryContainer : 'text.primary',
                transition: 'all 0.18s cubic-bezier(0.2, 0, 0, 1)',
                '&:hover': { bgcolor: dnd ? theme.md3.primaryContainer : theme.md3.surfaceContainerHigh }
              })}
            >
              <Badge badgeContent={unreadCount} color="primary" max={9}>
                {dnd ? <NotificationsOffRoundedIcon sx={{ fontSize: 17 }} /> : <NotificationsRoundedIcon sx={{ fontSize: 17 }} />}
              </Badge>
            </Box>
          </Tooltip>
        </Box>

        <GoogleAppsLauncher />

        <Tooltip title="Settings">
          <IconButton
            onClick={() => openSettingsTab(0)}
            sx={(theme) => ({
              display: { xs: 'inline-flex', md: settings.showSidebar ? 'none' : 'inline-flex' },
              width: 36,
              height: 36,
              bgcolor: theme.md3.primaryContainer,
              color: theme.md3.onPrimaryContainer,
              '&:hover': { opacity: 0.9 }
            })}
          >
            <SettingsRoundedIcon sx={{ fontSize: 17 }} />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Separated Fixed Right Open-Sidebar Trigger (Zero Header Layout Shift) */}
      <Fade in={!settings.showSidebar} unmountOnExit>
        <Box
          sx={{
            display: { xs: 'none', md: 'flex' },
            position: 'fixed',
            top: 20,
            right: 16,
            zIndex: 34
          }}
        >
          <Tooltip title="Open Sidebar" placement="left">
            <IconButton
              onClick={() => updateSettings({ showSidebar: true })}
              sx={(theme) => ({
                width: 38,
                height: 38,
                bgcolor: theme.md3.primaryContainer,
                color: theme.md3.onPrimaryContainer,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.16)',
                '&:hover': { opacity: 0.9 }
              })}
            >
              <ViewSidebarRoundedIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Fade>

      {/* Hourly + 5-Day Forecast Popover */}
      <WeatherPopover
        anchorEl={weatherAnchor}
        weather={weather}
        onClose={() => setWeatherAnchor(null)}
        onChangeCity={() => setCityPickerOpen(true)}
      />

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
                  bgcolor: dnd ? theme.md3.primaryContainer : theme.md3.surfaceContainer,
                  color: dnd ? theme.md3.onPrimaryContainer : 'text.primary'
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
