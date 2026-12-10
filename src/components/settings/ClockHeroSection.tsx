import React from 'react';
import { Box, Chip, Stack, TextField, Tooltip, Typography } from '@mui/material';
import { useApp } from '../../context/AppContext';
import type { ClockStyle } from '../../theme/tokens';
import { ConnectedSegmentedRow, M3SectionTitle, PreviewOptionCard, ToggleSettingRow } from './SettingsShared';

const CLOCK_STYLE_PREVIEWS: { key: ClockStyle; label: string; desc: string }[] = [
  { key: 'minimal', label: 'Minimal', desc: 'Clean balanced type' },
  { key: 'capsule', label: 'Capsule', desc: 'Tonal pill container' },
  { key: 'digital', label: 'Modern Sans', desc: 'Crisp geometric digits' },
  { key: 'editorial', label: 'Editorial', desc: 'Expressive serif italic' },
  { key: 'bento', label: 'Two-Tile Bento', desc: 'Split Pixel widgets' },
  { key: 'stacked', label: 'Two-Line Stack', desc: 'Bold lockscreen stack' },
  { key: 'outline', label: 'Outlined Kinetic', desc: 'Architectural stroke type' },
  { key: 'analog', label: 'Pixel Analog', desc: 'Minimal circular watch dial' },
  { key: 'ring', label: 'Progress Dial', desc: 'Seconds ring around time' }
];

const WATCH_COLOR_SWATCHES = [
  { label: 'Theme Auto', hex: '' },
  { label: 'Pure White', hex: '#ffffff' },
  { label: 'Soft Lilac', hex: '#e9b9ff' },
  { label: 'Sky Blue', hex: '#abc7ff' },
  { label: 'Sage Mint', hex: '#9ad4b0' },
  { label: 'Warm Amber', hex: '#ffb87d' },
  { label: 'Coral Rose', hex: '#ffb2c8' },
  { label: 'Charcoal', hex: '#1f1921' }
];

export const ClockHeroSection: React.FC = () => {
  const { settings, updateSettings } = useApp();

  return (
    <Stack spacing={3}>
      <Box>
        <M3SectionTitle>Personalization</M3SectionTitle>
        <TextField
          label="Display Name (Greeting & Local Presence)"
          size="small"
          fullWidth
          value={settings.userName}
          onChange={(e) => updateSettings({ userName: e.target.value })}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '18px' } }}
        />
      </Box>

      {/* Watch Text Color Picker */}
      <Box>
        <M3SectionTitle>Watch Text Color</M3SectionTitle>
        <Box sx={(theme) => ({ p: 2, borderRadius: '22px', bgcolor: theme.md3.surfaceContainer })}>
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
            {WATCH_COLOR_SWATCHES.map((sw) => {
              const selected = settings.clockColor.toLowerCase() === sw.hex.toLowerCase();
              return sw.hex === '' ? (
                <Chip
                  key="auto"
                  label="Auto (Theme)"
                  size="small"
                  onClick={() => updateSettings({ clockColor: '' })}
                  sx={(theme) => ({
                    fontWeight: 700,
                    bgcolor: selected ? theme.md3.primaryContainer : theme.md3.surfaceContainerHigh,
                    color: selected ? theme.md3.onPrimaryContainer : 'text.primary'
                  })}
                />
              ) : (
                <Tooltip key={sw.hex} title={sw.label}>
                  <Box
                    onClick={() => updateSettings({ clockColor: sw.hex })}
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      bgcolor: sw.hex,
                      cursor: 'pointer',
                      border: '2px solid',
                      borderColor: selected ? 'primary.main' : 'rgba(128,128,140,0.35)',
                      transform: selected ? 'scale(1.16)' : 'none',
                      transition: 'transform 0.15s ease'
                    }}
                  />
                </Tooltip>
              );
            })}
            <Tooltip title="Pick any custom watch color">
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, ml: 0.5 }}>
                <input
                  type="color"
                  value={settings.clockColor || '#e9b9ff'}
                  onChange={(e) => updateSettings({ clockColor: e.target.value })}
                  style={{ width: 32, height: 28, border: 'none', background: 'transparent', cursor: 'pointer' }}
                />
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  {settings.clockColor ? settings.clockColor.toUpperCase() : 'Custom'}
                </Typography>
              </Box>
            </Tooltip>
          </Box>
        </Box>
      </Box>

      {/* 9 Watch Styles Live Grid */}
      <Box>
        <M3SectionTitle>Watch Face Style ({CLOCK_STYLE_PREVIEWS.length} Styles)</M3SectionTitle>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 1.25 }}>
          {CLOCK_STYLE_PREVIEWS.map((c) => {
            const previewFont =
              c.key === 'editorial'
                ? '"Playfair Display", Georgia, serif'
                : '"Outfit", "Plus Jakarta Sans", sans-serif';
            const sampleColor = settings.clockColor || undefined;
            return (
              <PreviewOptionCard
                key={c.key}
                selected={settings.clockStyle === c.key}
                onClick={() => updateSettings({ clockStyle: c.key })}
                sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5 }}
              >
                <Box>
                  <Typography sx={{ fontWeight: 700 }} variant="body2">
                    {c.label}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {c.desc}
                  </Typography>
                </Box>
                {c.key === 'bento' ? (
                  <Box sx={{ display: 'inline-flex', gap: 0.5 }}>
                    <Box sx={(theme) => ({ px: 0.9, py: 0.35, borderRadius: 2, bgcolor: theme.md3.surfaceContainerHighest, color: sampleColor, fontWeight: 800, fontSize: '1rem', fontVariantNumeric: 'tabular-nums' })}>
                      09
                    </Box>
                    <Box sx={(theme) => ({ px: 0.9, py: 0.35, borderRadius: 2, bgcolor: theme.md3.primaryContainer, color: sampleColor || theme.md3.onPrimaryContainer, fontWeight: 800, fontSize: '1rem', fontVariantNumeric: 'tabular-nums' })}>
                      41
                    </Box>
                  </Box>
                ) : c.key === 'stacked' ? (
                  <Box sx={{ textAlign: 'right', lineHeight: 0.85, fontFamily: previewFont, fontWeight: 800, fontSize: '0.95rem' }}>
                    <Box sx={{ color: sampleColor }}>09</Box>
                    <Box sx={{ color: sampleColor || 'primary.main' }}>41</Box>
                  </Box>
                ) : c.key === 'analog' ? (
                  <Box sx={{ width: 32, height: 32, borderRadius: '50%', border: '2px solid', borderColor: sampleColor || 'primary.main', position: 'relative' }}>
                    <Box sx={{ position: 'absolute', left: '48%', top: '20%', width: 2, height: '32%', bgcolor: sampleColor || 'text.primary' }} />
                    <Box sx={{ position: 'absolute', left: '48%', top: '48%', width: '32%', height: 2, bgcolor: sampleColor || 'primary.main' }} />
                  </Box>
                ) : c.key === 'ring' ? (
                  <Box sx={{ width: 36, height: 36, borderRadius: '50%', border: '3px solid', borderColor: sampleColor || 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.62rem', fontWeight: 700, color: sampleColor }}>
                    9:41
                  </Box>
                ) : (
                  <Box
                    sx={(theme) => ({
                      px: c.key === 'capsule' ? 1.5 : 0,
                      py: c.key === 'capsule' ? 0.35 : 0,
                      borderRadius: c.key === 'capsule' ? '999px' : 2,
                      bgcolor: c.key === 'capsule' ? theme.md3.primaryContainer : 'transparent',
                      color: sampleColor || (c.key === 'capsule' ? theme.md3.onPrimaryContainer : 'inherit')
                    })}
                  >
                    <Typography
                      sx={{
                        fontFamily: previewFont,
                        fontStyle: c.key === 'editorial' ? 'italic' : 'normal',
                        fontWeight: 700,
                        fontSize: '1.2rem',
                        fontVariantNumeric: 'tabular-nums',
                        ...(c.key === 'outline'
                          ? { color: 'transparent', WebkitTextStroke: `1.5px ${sampleColor || '#d0bcff'}` }
                          : {})
                      }}
                    >
                      09:41
                    </Typography>
                  </Box>
                )}
              </PreviewOptionCard>
            );
          })}
        </Box>
      </Box>

      <Box>
        <M3SectionTitle>Time Format</M3SectionTitle>
        <ConnectedSegmentedRow<'12' | '24'>
          value={settings.timeFormat}
          onChange={(timeFormat) => updateSettings({ timeFormat })}
          options={[
            { value: '12', label: '9:41 AM', sublabel: '12-Hour Clock' },
            { value: '24', label: '21:41', sublabel: '24-Hour Clock' }
          ]}
        />
      </Box>

      <Stack spacing={1.25}>
        <ToggleSettingRow
          title="Show Seconds"
          description="Display ticking seconds next to minutes"
          checked={settings.showSeconds}
          onChange={(checked) => updateSettings({ showSeconds: checked })}
        />
        <ToggleSettingRow
          title="Expressive Accent Minutes"
          description="Tint minute digits and AM/PM badge with Material primary accent"
          checked={settings.clockExpressive}
          onChange={(checked) => updateSettings({ clockExpressive: checked })}
        />
      </Stack>
    </Stack>
  );
};
