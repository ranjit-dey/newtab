import React from 'react';
import { Box, Stack, Typography } from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import SettingsBrightnessRoundedIcon from '@mui/icons-material/SettingsBrightnessRounded';
import { useApp } from '../../context/AppContext';
import {
  MD3_PALETTES,
  SHORTCUT_SHAPE_STYLES,
  type Md3PaletteKey,
  type ShortcutShape,
  type ThemeMode
} from '../../theme/tokens';
import { PreviewOptionCard, ToggleSettingRow } from './SettingsShared';

const THEME_MODES: { key: ThemeMode; label: string; icon: React.ReactNode }[] = [
  { key: 'dark', label: 'Dark', icon: <DarkModeRoundedIcon fontSize="small" /> },
  { key: 'light', label: 'Light', icon: <LightModeRoundedIcon fontSize="small" /> },
  { key: 'system', label: 'System', icon: <SettingsBrightnessRoundedIcon fontSize="small" /> }
];

export const AppearanceSection: React.FC = () => {
  const { settings, updateSettings, resolvedMode } = useApp();

  return (
    <Stack spacing={3}>
      <Box>
        <Typography sx={{ fontWeight: 700 }} variant="subtitle2" gutterBottom>
          Theme Mode
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1.25 }}>
          {THEME_MODES.map((m) => (
            <PreviewOptionCard
              key={m.key}
              selected={settings.themeMode === m.key}
              onClick={() => updateSettings({ themeMode: m.key })}
              sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}
            >
              {m.icon}
              <Typography sx={{ fontWeight: 600 }} variant="body2">
                {m.label}
              </Typography>
            </PreviewOptionCard>
          ))}
        </Box>
      </Box>

      <Box>
        <Typography sx={{ fontWeight: 700 }} variant="subtitle2" gutterBottom>
          Material You Color Palette
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 1.25 }}>
          {(Object.keys(MD3_PALETTES) as Md3PaletteKey[]).map((key) => {
            const palette = MD3_PALETTES[key];
            const tone = palette[resolvedMode];
            const selected = settings.md3Palette === key;
            return (
              <PreviewOptionCard
                key={key}
                selected={selected}
                onClick={() => updateSettings({ md3Palette: key })}
                sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                  <Box
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      bgcolor: tone.surfaceContainer,
                      border: `3px solid ${tone.primary}`,
                      flexShrink: 0
                    }}
                  />
                  <Typography sx={{ fontWeight: 600 }} variant="body2">
                    {palette.label}
                  </Typography>
                </Box>
                {selected && <CheckCircleRoundedIcon color="primary" fontSize="small" />}
              </PreviewOptionCard>
            );
          })}
        </Box>
      </Box>

      <ToggleSettingRow
        title="UI Backdrop Blur"
        description="Enable frosted translucent cards over wallpaper, or switch to solid Material tonal surfaces"
        checked={settings.enableUiBlur}
        onChange={(checked) => updateSettings({ enableUiBlur: checked })}
      />

      <Box>
        <Typography sx={{ fontWeight: 700 }} variant="subtitle2" gutterBottom>
          Shortcut Icon Shape
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(3, 1fr)', md: 'repeat(6, 1fr)' }, gap: 1 }}>
          {(Object.keys(SHORTCUT_SHAPE_STYLES) as ShortcutShape[]).map((shapeKey) => {
            const shape = SHORTCUT_SHAPE_STYLES[shapeKey];
            return (
              <PreviewOptionCard
                key={shapeKey}
                selected={settings.shortcutShape === shapeKey}
                onClick={() => updateSettings({ shortcutShape: shapeKey })}
                sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, py: 1.5 }}
              >
                <Box
                  sx={{
                    width: 34,
                    height: 34,
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    borderRadius: shape.borderRadius,
                    clipPath: shape.clipPath
                  }}
                >
                  A
                </Box>
                <Typography sx={{ fontWeight: 600 }} variant="caption">
                  {shape.label}
                </Typography>
              </PreviewOptionCard>
            );
          })}
        </Box>
      </Box>

      <ToggleSettingRow
        title="20-20-20 Eye-Care Reminder"
        description="Subtle notification every 20 minutes to rest your eyes"
        checked={settings.enableEyeCare}
        onChange={(checked) => updateSettings({ enableEyeCare: checked })}
      />
    </Stack>
  );
};
