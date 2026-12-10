import React, { useState } from 'react';
import {
  Badge,
  Box,
  Button,
  Divider,
  IconButton,
  Paper,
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
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import PaletteOutlinedIcon from '@mui/icons-material/PaletteOutlined';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import { useApp } from '../context/AppContext';
import { useNotify } from '../context/NotificationContext';
import { describeWmoCode } from '../services/weather';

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
    setPaletteOpen,
    openSettingsTab,
    deckOpen,
    setDeckOpen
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
        pt: 2,
        pb: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1.5,
        zIndex: 30
      }}
    >
      {/* Left: Pixel At-a-Glance Weather Capsule */}
      <Box>
        {settings.showWeather && (
          <Tooltip
            title={
              weather
                ? `${describeWmoCode(weather.code)} • Feels like ${weather.feelsLike}${weather.unit} • Humidity ${weather.humidity}%`
                : 'Click to set location'
            }
          >
            <Paper
              onClick={() => setCityPickerOpen(true)}
              sx={(theme) => ({
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1.25,
                pl: 0.85,
                pr: 2,
                height: 44,
                borderRadius: '999px',
                cursor: 'pointer',
                bgcolor: theme.md3.surfaceContainerLow,
                '&:hover': {
                  bgcolor: theme.md3.surfaceContainerHigh,
                  transform: 'translateY(-1px)'
                }
              })}
            >
              <Box
                sx={(theme) => ({
                  width: 30,
                  height: 30,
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
            </Paper>
          </Tooltip>
        )}
      </Box>

      {/* Right: Pixel Quick Controls Capsule + Customize & Nexus Pills */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        <Paper
          sx={(theme) => ({
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.4,
            px: 0.75,
            height: 44,
            borderRadius: '999px',
            bgcolor: theme.md3.surfaceContainerLow
          })}
        >
          <Tooltip title={privacyBlur ? 'Disable Privacy Blur' : 'Privacy Mode (Blur Bookmarks)'}>
            <IconButton
              size="small"
              onClick={togglePrivacyBlur}
              sx={(theme) => ({
                bgcolor: privacyBlur ? theme.md3.secondaryContainer : 'transparent',
                color: privacyBlur ? theme.md3.onSecondaryContainer : 'text.primary'
              })}
            >
              {privacyBlur ? <VisibilityOffRoundedIcon fontSize="small" /> : <VisibilityRoundedIcon fontSize="small" />}
            </IconButton>
          </Tooltip>

          <Tooltip title={compactMode ? 'Standard Card Density' : 'Compact Cards'}>
            <IconButton
              size="small"
              onClick={toggleCompactMode}
              sx={(theme) => ({
                bgcolor: compactMode ? theme.md3.secondaryContainer : 'transparent',
                color: compactMode ? theme.md3.onSecondaryContainer : 'text.primary'
              })}
            >
              <ViewAgendaRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Trash & Recovery">
            <IconButton size="small" onClick={(e) => setTrashAnchor(e.currentTarget)}>
              <Badge badgeContent={trash.length} color="primary" max={9}>
                <DeleteOutlineRoundedIcon fontSize="small" />
              </Badge>
            </IconButton>
          </Tooltip>

          <Divider orientation="vertical" flexItem sx={{ my: 1, mx: 0.35 }} />

          <Tooltip title="Notification Center">
            <IconButton
              size="small"
              color={dnd ? 'warning' : 'default'}
              onClick={(e) => {
                setNotifAnchor(e.currentTarget);
                markAllRead();
              }}
            >
              <Badge badgeContent={unreadCount} color="primary" max={9}>
                {dnd ? <NotificationsOffRoundedIcon fontSize="small" /> : <NotificationsRoundedIcon fontSize="small" />}
              </Badge>
            </IconButton>
          </Tooltip>

          <Tooltip title="Command Palette (Cmd / Ctrl + K)">
            <IconButton size="small" onClick={() => setPaletteOpen(true)}>
              <SearchRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Paper>

        <Button
          onClick={() => openSettingsTab(0)}
          startIcon={<PaletteOutlinedIcon sx={{ fontSize: 18 }} />}
          sx={(theme) => ({
            height: 44,
            px: 2,
            borderRadius: '999px',
            bgcolor: theme.md3.surfaceContainerLow,
            color: 'text.primary',
            border: `1px solid ${theme.md3.outlineVariant}`,
            backdropFilter: theme.md3.blurEnabled ? 'blur(24px)' : 'none',
            '&:hover': {
              bgcolor: theme.md3.primaryContainer,
              color: theme.md3.onPrimaryContainer
            }
          })}
        >
          Customize
        </Button>

        {settings.showLocalFriend && (
          <Button
            onClick={() => setDeckOpen(!deckOpen)}
            startIcon={<DashboardRoundedIcon sx={{ fontSize: 18 }} />}
            sx={(theme) => ({
              height: 44,
              px: 2,
              borderRadius: '999px',
              bgcolor: deckOpen ? theme.md3.primaryContainer : theme.md3.surfaceContainerLow,
              color: deckOpen ? theme.md3.onPrimaryContainer : 'text.primary',
              border: `1px solid ${deckOpen ? theme.md3.outline : theme.md3.outlineVariant}`,
              backdropFilter: theme.md3.blurEnabled ? 'blur(24px)' : 'none',
              '&:hover': {
                bgcolor: theme.md3.primaryContainer,
                color: theme.md3.onPrimaryContainer
              }
            })}
          >
            Nexus
          </Button>
        )}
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
        <Box sx={{ width: 320, maxHeight: 380, display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ px: 2.25, py: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider' }}>
            <Typography sx={{ fontWeight: 700 }} variant="subtitle2">
              Trash &amp; Recovery
            </Typography>
            {trash.length > 0 && (
              <Button size="small" onClick={emptyTrash}>
                Empty
              </Button>
            )}
          </Box>
          <Stack spacing={0.75} sx={{ p: 1.5, overflowY: 'auto', maxHeight: 310 }}>
            {trash.length === 0 ? (
              <Typography variant="caption" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                Trash is empty
              </Typography>
            ) : (
              trash.map((entry, idx) => (
                <Box
                  key={`${entry.deletedAt}_${idx}`}
                  sx={{
                    p: 1.25,
                    borderRadius: 2.5,
                    bgcolor: 'action.hover',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1
                  }}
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
                    variant="outlined"
                    startIcon={<RestoreFromTrashRoundedIcon fontSize="small" />}
                    onClick={() => restoreTrash(idx)}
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
        <Box sx={{ width: 340, maxHeight: 400, display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ px: 2.25, py: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider' }}>
            <Typography sx={{ fontWeight: 700 }} variant="subtitle2">
              Notifications
            </Typography>
            <Box sx={{ display: 'flex', gap: 0.75 }}>
              <Button size="small" variant={dnd ? 'contained' : 'outlined'} color={dnd ? 'warning' : 'inherit'} onClick={toggleDnd}>
                {dnd ? 'Muted' : 'DND'}
              </Button>
              <Button size="small" onClick={clearHistory}>
                Clear
              </Button>
            </Box>
          </Box>
          <Stack spacing={0.75} sx={{ p: 1.5, overflowY: 'auto', maxHeight: 320 }}>
            {history.length === 0 ? (
              <Typography variant="caption" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
                You&apos;re all caught up
              </Typography>
            ) : (
              history.map((item) => (
                <Box
                  key={item.id}
                  sx={{
                    p: 1.25,
                    borderRadius: 2.5,
                    bgcolor: 'action.hover'
                  }}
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
