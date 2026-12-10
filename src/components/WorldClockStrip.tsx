import React, { useEffect, useState } from 'react';
import { Box, Chip, Collapse, IconButton, Popover, Stack, Tooltip, Typography } from '@mui/material';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { useApp } from '../context/AppContext';
import { StorageService } from '../services/storage';
import type { WorldClockZone } from '../types/app';

const DEFAULT_ZONES: WorldClockZone[] = [
  { id: 'utc', label: 'UTC', timeZone: 'UTC' },
  { id: 'nyc', label: 'New York', timeZone: 'America/New_York' },
  { id: 'lon', label: 'London', timeZone: 'Europe/London' },
  { id: 'tok', label: 'Tokyo', timeZone: 'Asia/Tokyo' }
];

const EXTRA_ZONE_CATALOG: WorldClockZone[] = [
  ...DEFAULT_ZONES,
  { id: 'sf', label: 'San Francisco', timeZone: 'America/Los_Angeles' },
  { id: 'par', label: 'Paris', timeZone: 'Europe/Paris' },
  { id: 'dxb', label: 'Dubai', timeZone: 'Asia/Dubai' },
  { id: 'blr', label: 'Bengaluru', timeZone: 'Asia/Kolkata' },
  { id: 'sin', label: 'Singapore', timeZone: 'Asia/Singapore' },
  { id: 'syd', label: 'Sydney', timeZone: 'Australia/Sydney' }
];

export const WorldClockStrip: React.FC = () => {
  const { settings } = useApp();
  const [zones, setZones] = useState<WorldClockZone[]>(DEFAULT_ZONES);
  const [now, setNow] = useState(() => new Date());
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  useEffect(() => {
    StorageService.get<{ world_clock_zones?: WorldClockZone[] }>('world_clock_zones').then((d) => {
      if (Array.isArray(d.world_clock_zones) && d.world_clock_zones.length > 0) {
        setZones(d.world_clock_zones);
      }
    });
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const is12h = settings.timeFormat === '12';

  const toggleZone = (zone: WorldClockZone) => {
    const exists = zones.some((z) => z.id === zone.id);
    const next = exists
      ? zones.length > 1
        ? zones.filter((z) => z.id !== zone.id)
        : zones
      : [...zones, zone];
    setZones(next);
    StorageService.set({ world_clock_zones: next });
  };

  return (
    <Collapse in={settings.showWorldClock} timeout={240} unmountOnExit sx={{ width: '100%', maxWidth: 780 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: 1,
          width: '100%'
        }}
      >
      {zones.map((z) => {
        let timeStr = '--:--';
        try {
          timeStr = now.toLocaleTimeString([], {
            timeZone: z.timeZone,
            hour: '2-digit',
            minute: '2-digit',
            hour12: is12h
          });
        } catch {
          // ignore
        }
        return (
          <Box
            key={z.id}
            sx={(theme) => ({
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              pl: 1.5,
              pr: zones.length > 1 ? 0.85 : 1.5,
              py: 0.55,
              borderRadius: '999px',
              bgcolor: theme.md3.surfaceContainerLow,
              '&:hover .wc-rm': { opacity: 1 }
            })}
          >
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
              {z.label}
            </Typography>
            <Typography variant="caption" sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
              {timeStr}
            </Typography>
            {zones.length > 1 && (
              <IconButton
                size="small"
                className="wc-rm"
                onClick={() => toggleZone(z)}
                sx={{ p: 0.25, opacity: 0, transition: 'opacity 0.15s ease' }}
              >
                <CloseRoundedIcon sx={{ fontSize: 12 }} />
              </IconButton>
            )}
          </Box>
        );
      })}

      <Tooltip title="Customize World Clocks">
        <IconButton
          size="small"
          onClick={(e) => setAnchorEl(e.currentTarget)}
          sx={(theme) => ({
            width: 30,
            height: 30,
            bgcolor: theme.md3.surfaceContainerLow,
            color: 'text.secondary',
            '&:hover': { bgcolor: theme.md3.primaryContainer, color: theme.md3.onPrimaryContainer }
          })}
        >
          <AddRoundedIcon sx={{ fontSize: 16 }} />
        </IconButton>
      </Tooltip>

      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        sx={{ mt: 1 }}
      >
        <Box sx={{ width: 280, p: 2 }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1.25 }}>
            <PublicRoundedIcon fontSize="small" color="primary" />
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              World Clocks
            </Typography>
          </Stack>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            {EXTRA_ZONE_CATALOG.map((z) => {
              const active = zones.some((item) => item.id === z.id);
              return (
                <Chip
                  key={z.id}
                  label={z.label}
                  size="small"
                  onClick={() => toggleZone(z)}
                  sx={(theme) => ({
                    bgcolor: active ? theme.md3.secondaryContainer : theme.md3.surfaceContainer,
                    color: active ? theme.md3.onSecondaryContainer : 'text.primary'
                  })}
                />
              );
            })}
          </Box>
        </Box>
      </Popover>
      </Box>
    </Collapse>
  );
};
