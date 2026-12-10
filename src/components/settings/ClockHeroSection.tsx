import React from 'react';
import { Box, Stack, TextField, Typography } from '@mui/material';
import { useApp } from '../../context/AppContext';
import type { ClockStyle } from '../../theme/tokens';
import { ConnectedSegmentedRow, M3SectionTitle, PreviewOptionCard, ToggleSettingRow } from './SettingsShared';

const CLOCK_STYLE_PREVIEWS: { key: ClockStyle; label: string; desc: string }[] = [
  { key: 'minimal', label: 'Minimal', desc: 'Clean balanced type' },
  { key: 'capsule', label: 'Capsule', desc: 'Tonal pill container' },
  { key: 'digital', label: 'Modern Sans', desc: 'Crisp geometric digits' },
  { key: 'editorial', label: 'Editorial', desc: 'Expressive serif italic' },
  { key: 'bento', label: 'Two-Tile Bento', desc: 'Split Pixel widgets' }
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

      <Box>
        <M3SectionTitle>Clock Face Style</M3SectionTitle>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 1.25 }}>
          {CLOCK_STYLE_PREVIEWS.map((c) => {
            const previewFont =
              c.key === 'editorial'
                ? '"Playfair Display", Georgia, serif'
                : '"Outfit", "Plus Jakarta Sans", sans-serif';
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
                    <Box sx={(theme) => ({ px: 0.9, py: 0.35, borderRadius: 2, bgcolor: theme.md3.surfaceContainerHighest, fontWeight: 800, fontSize: '1.05rem', fontVariantNumeric: 'tabular-nums' })}>
                      09
                    </Box>
                    <Box sx={(theme) => ({ px: 0.9, py: 0.35, borderRadius: 2, bgcolor: theme.md3.primaryContainer, color: theme.md3.onPrimaryContainer, fontWeight: 800, fontSize: '1.05rem', fontVariantNumeric: 'tabular-nums' })}>
                      41
                    </Box>
                  </Box>
                ) : (
                  <Box
                    sx={(theme) => ({
                      px: c.key === 'capsule' ? 1.5 : 0,
                      py: c.key === 'capsule' ? 0.35 : 0,
                      borderRadius: c.key === 'capsule' ? '999px' : 2,
                      bgcolor: c.key === 'capsule' ? theme.md3.primaryContainer : 'transparent',
                      color: c.key === 'capsule' ? theme.md3.onPrimaryContainer : 'inherit'
                    })}
                  >
                    <Typography
                      sx={{
                        fontFamily: previewFont,
                        fontStyle: c.key === 'editorial' ? 'italic' : 'normal',
                        fontWeight: 600,
                        fontSize: '1.25rem',
                        fontVariantNumeric: 'tabular-nums'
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
