import React, { useState } from 'react';
import { Box, Button, Slider, Typography } from '@mui/material';
import GrainRoundedIcon from '@mui/icons-material/GrainRounded';
import WavesRoundedIcon from '@mui/icons-material/WavesRounded';
import LocalFireDepartmentRoundedIcon from '@mui/icons-material/LocalFireDepartmentRounded';
import GraphicEqRoundedIcon from '@mui/icons-material/GraphicEqRounded';
import VolumeUpRoundedIcon from '@mui/icons-material/VolumeUpRounded';
import { soundscapeEngine, type SoundTrackType } from '../../services/soundscapes';

const TRACKS: { id: SoundTrackType; label: string; icon: React.ReactNode }[] = [
  { id: 'rain', label: 'Gentle Rain', icon: <GrainRoundedIcon /> },
  { id: 'waves', label: 'Ocean Waves', icon: <WavesRoundedIcon /> },
  { id: 'campfire', label: 'Campfire', icon: <LocalFireDepartmentRoundedIcon /> },
  { id: 'noise', label: 'Focus Noise', icon: <GraphicEqRoundedIcon /> }
];

export const SoundsPane: React.FC = () => {
  const [activeTrack, setActiveTrack] = useState<SoundTrackType | null>(soundscapeEngine.currentTrack);
  const [volume, setVolume] = useState(soundscapeEngine.volume);

  const toggleTrack = (track: SoundTrackType) => {
    if (activeTrack === track) {
      soundscapeEngine.stop();
      setActiveTrack(null);
    } else {
      soundscapeEngine.play(track);
      setActiveTrack(track);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.25 }}>
        {TRACKS.map((t) => {
          const isOn = activeTrack === t.id;
          return (
            <Box
              key={t.id}
              onClick={() => toggleTrack(t.id)}
              sx={(theme) => ({
                p: 2,
                borderRadius: '22px',
                cursor: 'pointer',
                bgcolor: isOn ? theme.md3.primaryContainer : theme.md3.surfaceContainer,
                color: isOn ? theme.md3.onPrimaryContainer : 'text.primary',
                outline: isOn ? '2px solid' : '2px solid transparent',
                outlineColor: isOn ? 'primary.main' : 'transparent',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 0.85,
                transition: 'all 0.16s cubic-bezier(0.2, 0, 0, 1)',
                '&:hover': {
                  bgcolor: isOn ? theme.md3.primaryContainer : theme.md3.surfaceContainerHigh
                }
              })}
            >
              {t.icon}
              <Typography sx={{ fontWeight: 600 }} variant="caption">
                {t.label}
              </Typography>
            </Box>
          );
        })}
      </Box>

      <Box
        sx={(theme) => ({
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 2,
          py: 1.25,
          borderRadius: '22px',
          bgcolor: theme.md3.surfaceContainer
        })}
      >
        <VolumeUpRoundedIcon fontSize="small" color="primary" />
        <Slider
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(_, v) => {
            const val = v as number;
            setVolume(val);
            soundscapeEngine.setVolume(val);
          }}
        />
        <Button
          size="small"
          onClick={() => {
            if (activeTrack) {
              soundscapeEngine.stop();
              setActiveTrack(null);
            } else {
              soundscapeEngine.play('rain');
              setActiveTrack('rain');
            }
          }}
          sx={(theme) => ({
            bgcolor: activeTrack ? theme.md3.secondaryContainer : theme.md3.primaryContainer,
            color: activeTrack ? theme.md3.onSecondaryContainer : theme.md3.onPrimaryContainer
          })}
        >
          {activeTrack ? 'Pause' : 'Play'}
        </Button>
      </Box>
    </Box>
  );
};
