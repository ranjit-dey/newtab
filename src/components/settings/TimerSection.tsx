import React from 'react';
import { Box, Slider, Stack, Tooltip, Typography } from '@mui/material';
import VolumeUpRoundedIcon from '@mui/icons-material/VolumeUpRounded';
import { useApp } from '../../context/AppContext';
import type { TimerChimeType } from '../../types/app';
import { soundscapeEngine } from '../../services/soundscapes';
import { M3SectionTitle, PreviewOptionCard, ToggleSettingRow } from './SettingsShared';

const CHIME_OPTIONS: { key: TimerChimeType; label: string; desc: string }[] = [
  { key: 'haptic', label: 'Soft Haptic', desc: 'Clean dual tap' },
  { key: 'marimba', label: 'Warm Marimba', desc: 'Melodic 3-note chord' },
  { key: 'bell', label: 'Crystal Bell', desc: 'Bright clear harmonic' },
  { key: 'zen', label: 'Zen Bowl', desc: 'Deep resonant shimmer' },
  { key: 'silent', label: 'Silent', desc: 'Visual alert only' }
];

export const TimerSection: React.FC = () => {
  const { settings, updateSettings } = useApp();

  return (
    <Stack spacing={3}>
      <Box>
        <M3SectionTitle>Interval Durations</M3SectionTitle>
        <Box sx={(theme) => ({ p: 2.25, borderRadius: '22px', bgcolor: theme.md3.surfaceContainer })}>
          <Stack spacing={2}>
            <Box>
              <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.5 }}>
                <Typography sx={{ fontWeight: 600 }} variant="body2">
                  Focus Session
                </Typography>
                <Typography sx={{ fontWeight: 700 }} variant="body2" color="primary.main">
                  {settings.timerFocusMins} min
                </Typography>
              </Stack>
              <Slider
                min={5}
                max={90}
                step={5}
                value={settings.timerFocusMins}
                onChange={(_, v) => updateSettings({ timerFocusMins: Number(v) })}
              />
            </Box>

            <Box>
              <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.5 }}>
                <Typography sx={{ fontWeight: 600 }} variant="body2">
                  Short Break
                </Typography>
                <Typography sx={{ fontWeight: 700 }} variant="body2" color="primary.main">
                  {settings.timerShortBreakMins} min
                </Typography>
              </Stack>
              <Slider
                min={1}
                max={20}
                value={settings.timerShortBreakMins}
                onChange={(_, v) => updateSettings({ timerShortBreakMins: Number(v) })}
              />
            </Box>

            <Box>
              <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.5 }}>
                <Typography sx={{ fontWeight: 600 }} variant="body2">
                  Long Break
                </Typography>
                <Typography sx={{ fontWeight: 700 }} variant="body2" color="primary.main">
                  {settings.timerLongBreakMins} min
                </Typography>
              </Stack>
              <Slider
                min={5}
                max={45}
                step={5}
                value={settings.timerLongBreakMins}
                onChange={(_, v) => updateSettings({ timerLongBreakMins: Number(v) })}
              />
            </Box>
          </Stack>
        </Box>
      </Box>

      <Box>
        <M3SectionTitle>Completion Sound (Tap to Preview)</M3SectionTitle>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 1 }}>
          {CHIME_OPTIONS.map((chime) => {
            const selected = settings.timerSound === chime.key;
            return (
              <PreviewOptionCard
                key={chime.key}
                selected={selected}
                onClick={() => {
                  updateSettings({ timerSound: chime.key });
                  soundscapeEngine.playChime(chime.key);
                }}
                sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
              >
                <Box>
                  <Typography sx={{ fontWeight: 700 }} variant="body2">
                    {chime.label}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {chime.desc}
                  </Typography>
                </Box>
                <Tooltip title="Preview chime">
                  <VolumeUpRoundedIcon fontSize="small" color={selected ? 'primary' : 'action'} />
                </Tooltip>
              </PreviewOptionCard>
            );
          })}
        </Box>
      </Box>

      <ToggleSettingRow
        title="Auto-Start Breaks"
        description="Automatically trigger next timer interval on completion"
        checked={settings.timerAutoStart}
        onChange={(checked) => updateSettings({ timerAutoStart: checked })}
      />
    </Stack>
  );
};
