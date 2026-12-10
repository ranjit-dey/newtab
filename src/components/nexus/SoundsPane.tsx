import React, { useState } from 'react';
import { Box, Button, CardActionArea, Slider, Typography } from '@mui/material';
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
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Typography sx={{ fontWeight: 700 }} variant="subtitle2">
        Ambient Soundscapes
      </Typography>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1 }}>
        {TRACKS.map((t) => {
          const isOn = activeTrack === t.id;
          return (
            <CardActionArea
              key={t.id}
              onClick={() => toggleTrack(t.id)}
              sx={{
                p: 1.75,
                borderRadius: 2.5,
                bgcolor: isOn ? 'primary.main' : 'action.hover',
                color: isOn ? 'primary.contrastText' : 'text.primary',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 0.75,
                transition: 'all 0.15s ease'
              }}
            >
              {t.icon}
              <Typography sx={{ fontWeight: 600 }} variant="caption">
                {t.label}
              </Typography>
            </CardActionArea>
          );
        })}
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 1.5, py: 1, borderRadius: 2, bgcolor: 'action.hover' }}>
        <VolumeUpRoundedIcon fontSize="small" color="action" />
        <Slider
          size="small"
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
          variant="outlined"
          onClick={() => {
            if (activeTrack) {
              soundscapeEngine.stop();
              setActiveTrack(null);
            } else {
              soundscapeEngine.play('rain');
              setActiveTrack('rain');
            }
          }}
        >
          {activeTrack ? 'Pause' : 'Play'}
        </Button>
      </Box>
    </Box>
  );
};
