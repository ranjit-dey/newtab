import React from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import SettingsBrightnessRoundedIcon from '@mui/icons-material/SettingsBrightnessRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import { useApp } from '../../context/AppContext';
import { useNotify } from '../../context/NotificationContext';
import { buildMonetPaletteFromHex } from '../../services/colorExtractor';
import {
  MD3_PALETTES,
  SHORTCUT_SHAPE_STYLES,
  type Md3PaletteKey,
  type ShortcutShape,
  type ThemeMode
} from '../../theme/tokens';
import { ConnectedSegmentedRow, M3SectionTitle, PreviewOptionCard, ToggleSettingRow } from './SettingsShared';

export const AppearanceSection: React.FC = () => {
  const { settings, updateSettings, extractWallpaperMonet, resolvedMode } = useApp();
  const { notify } = useNotify();

  return (
    <Stack spacing={3}>
      <Box>
        <M3SectionTitle>Theme Mode</M3SectionTitle>
        <ConnectedSegmentedRow<ThemeMode>
          value={settings.themeMode}
          onChange={(mode) => updateSettings({ themeMode: mode })}
          options={[
            { value: 'dark', label: 'Dark', icon: <DarkModeRoundedIcon fontSize="small" /> },
            { value: 'light', label: 'Light', icon: <LightModeRoundedIcon fontSize="small" /> },
            { value: 'system', label: 'System', icon: <SettingsBrightnessRoundedIcon fontSize="small" /> }
          ]}
        />
      </Box>

      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.25 }}>
          <M3SectionTitle>Material You Color Palette</M3SectionTitle>
          <Button
            size="small"
            startIcon={<AutoAwesomeRoundedIcon sx={{ fontSize: 15 }} />}
            onClick={async () => {
              await extractWallpaperMonet();
              notify({ title: 'Pixel Monet Extracted', message: 'Dynamic theme matched to current wallpaper.', type: 'success', recordHistory: false, duration: 2200 });
            }}
            sx={(theme) => ({
              bgcolor: theme.md3.primaryContainer,
              color: theme.md3.onPrimaryContainer,
              fontSize: '0.72rem'
            })}
          >
            Extract from Wallpaper
          </Button>
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 1.25 }}>
          {([...Object.keys(MD3_PALETTES), 'monet'] as Md3PaletteKey[]).map((key) => {
            const palette =
              key === 'monet'
                ? buildMonetPaletteFromHex(settings.monetSeedHex)
                : MD3_PALETTES[key as Exclude<Md3PaletteKey, 'monet'>];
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
                      bgcolor: tone.surfaceContainerHighest,
                      border: `4px solid ${tone.primary}`,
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

      <Box>
        <M3SectionTitle>Surface &amp; Comfort</M3SectionTitle>
        <Stack spacing={1.25}>
          <ToggleSettingRow
            title="UI Backdrop Blur"
            description="Translucent frosted cards over wallpaper (disable for crisp solid Material tonal surfaces)"
            checked={settings.enableUiBlur}
            onChange={(checked) => updateSettings({ enableUiBlur: checked })}
          />
          <ToggleSettingRow
            title="20-20-20 Eye-Care Reminder"
            description="Subtle notification every 20 minutes to rest your eyes"
            checked={settings.enableEyeCare}
            onChange={(checked) => updateSettings({ enableEyeCare: checked })}
          />
        </Stack>
      </Box>

      <Box>
        <M3SectionTitle>Expressive Icon Shapes</M3SectionTitle>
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
                    width: 36,
                    height: 36,
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.78rem',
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
    </Stack>
  );
};
