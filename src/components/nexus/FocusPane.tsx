import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Collapse,
  IconButton,
  Slider,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography
} from '@mui/material';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import PauseRoundedIcon from '@mui/icons-material/PauseRounded';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import GrainRoundedIcon from '@mui/icons-material/GrainRounded';
import WavesRoundedIcon from '@mui/icons-material/WavesRounded';
import GraphicEqRoundedIcon from '@mui/icons-material/GraphicEqRounded';
import { useApp } from '../../context/AppContext';
import { useNotify } from '../../context/NotificationContext';
import { StorageService } from '../../services/storage';
import { soundscapeEngine, type SoundTrackType } from '../../services/soundscapes';

type TimerMode = 'pomodoro' | 'short' | 'long' | 'custom';

export const FocusPane: React.FC = () => {
  const { settings, setActiveNexusTab } = useApp();
  const { notify } = useNotify();

  const [mode, setMode] = useState<TimerMode>('pomodoro');
  const [totalSeconds, setTotalSeconds] = useState((settings.timerFocusMins || 25) * 60);
  const [remainingSeconds, setRemainingSeconds] = useState((settings.timerFocusMins || 25) * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [completedToday, setCompletedToday] = useState(0);
  const [showCustom, setShowCustom] = useState(false);
  const [customH, setCustomH] = useState('00');
  const [customM, setCustomM] = useState('25');
  const [customS, setCustomS] = useState('00');
  const [quickSound, setQuickSound] = useState<SoundTrackType | null>(null);

  const endTimeRef = useRef<number | null>(null);

  useEffect(() => {
    const todayKey = `pomodoroStreak_${new Date().toISOString().slice(0, 10)}`;
    StorageService.get<Record<string, number>>(todayKey).then((d) => {
      setCompletedToday(d[todayKey] || 0);
    });
  }, []);

  useEffect(() => {
    if (isRunning || mode === 'custom') return;
    const mins =
      mode === 'short'
        ? settings.timerShortBreakMins || 5
        : mode === 'long'
          ? settings.timerLongBreakMins || 15
          : settings.timerFocusMins || 25;
    setTotalSeconds(mins * 60);
    setRemainingSeconds(mins * 60);
    setCustomH(Math.floor(mins / 60).toString().padStart(2, '0'));
    setCustomM((mins % 60).toString().padStart(2, '0'));
    setCustomS('00');
  }, [settings.timerFocusMins, settings.timerShortBreakMins, settings.timerLongBreakMins, mode, isRunning]);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      if (!endTimeRef.current) return;
      const secsLeft = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
      setRemainingSeconds(secsLeft);
      const mins = Math.floor(secsLeft / 60);
      const secs = secsLeft % 60;
      document.title = `(${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}) New Tab`;

      if (secsLeft <= 0) {
        setIsRunning(false);
        endTimeRef.current = null;
        document.title = 'New Tab';
        soundscapeEngine.playChime(settings.timerSound);

        if (mode === 'pomodoro') {
          setCompletedToday((prev) => {
            const next = prev + 1;
            const todayKey = `pomodoroStreak_${new Date().toISOString().slice(0, 10)}`;
            StorageService.set({ [todayKey]: next });
            notify({
              title: 'Focus Session Complete',
              message: `Focus block done. ${next} session(s) completed today.`,
              type: 'success',
              osNotify: true,
              onAction: () => setActiveNexusTab('focus'),
              actionLabel: 'Open'
            });
            return next;
          });
        } else {
          notify({
            title: 'Break Finished',
            message: 'Ready to jump back into focus?',
            type: 'info',
            osNotify: true
          });
        }
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [isRunning, mode, notify, setActiveNexusTab, settings.timerSound]);

  const switchMode = (nextMode: TimerMode) => {
    setIsRunning(false);
    endTimeRef.current = null;
    document.title = 'New Tab';
    setMode(nextMode);
    const mins =
      nextMode === 'short'
        ? settings.timerShortBreakMins || 5
        : nextMode === 'long'
          ? settings.timerLongBreakMins || 15
          : settings.timerFocusMins || 25;
    setTotalSeconds(mins * 60);
    setRemainingSeconds(mins * 60);
  };

  const adjustTime = (deltaMins: number) => {
    const nextRem = Math.max(60, remainingSeconds + deltaMins * 60);
    setRemainingSeconds(nextRem);
    setTotalSeconds((prev) => Math.max(prev, nextRem));
    if (isRunning) {
      endTimeRef.current = Date.now() + nextRem * 1000;
    }
  };

  const toggleRun = () => {
    if (isRunning) {
      if (endTimeRef.current) {
        setRemainingSeconds(Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000)));
      }
      endTimeRef.current = null;
      setIsRunning(false);
      document.title = 'New Tab';
    } else {
      endTimeRef.current = Date.now() + remainingSeconds * 1000;
      setIsRunning(true);
    }
  };

  const handleReset = () => {
    switchMode(mode === 'custom' ? 'pomodoro' : mode);
  };

  const applyCustomHMS = () => {
    const h = parseInt(customH || '0', 10) || 0;
    const m = parseInt(customM || '0', 10) || 0;
    const s = parseInt(customS || '0', 10) || 0;
    const secs = h * 3600 + m * 60 + s;
    if (secs <= 0) return;
    setIsRunning(false);
    endTimeRef.current = null;
    setMode('custom');
    setTotalSeconds(secs);
    setRemainingSeconds(secs);
  };

  const h = Math.floor(remainingSeconds / 3600);
  const m = Math.floor((remainingSeconds % 3600) / 60);
  const s = remainingSeconds % 60;
  const formatted =
    h > 0
      ? `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
      : `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const progress = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
  const dashoffset = circumference * (1 - progress);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
      {/* Mode Switcher + Custom Toggle */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, width: '100%' }}>
        <ToggleButtonGroup
          exclusive
          size="small"
          fullWidth
          value={mode === 'custom' ? null : mode}
          onChange={(_, val) => val && switchMode(val)}
        >
          <ToggleButton value="pomodoro">Focus</ToggleButton>
          <ToggleButton value="short">Short</ToggleButton>
          <ToggleButton value="long">Long</ToggleButton>
        </ToggleButtonGroup>
        <Tooltip title="Exact Custom Time (H:M:S)">
          <IconButton
            size="small"
            color={showCustom ? 'primary' : 'default'}
            onClick={() => setShowCustom((v) => !v)}
          >
            <TuneRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Circular Ring */}
      <Box sx={{ position: 'relative', width: 164, height: 164, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="164" height="164" viewBox="0 0 160 160" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="80" cy="80" r="64" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
          <circle
            cx="80"
            cy="80"
            r="64"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashoffset}
            style={{ transition: 'stroke-dashoffset 0.5s ease' }}
          />
        </svg>
        <Box sx={{ position: 'absolute', textAlign: 'center', color: 'primary.main' }}>
          <Typography
            variant="h4"
            color="text.primary"
            sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}
          >
            {formatted}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {completedToday} session{completedToday === 1 ? '' : 's'} today
          </Typography>
        </Box>
      </Box>

      {/* Quick Minute Adjusters (works live while running) */}
      <Box sx={{ display: 'flex', gap: 0.75, width: '100%' }}>
        {[-5, -1, 1, 5].map((d) => (
          <Button
            key={d}
            size="small"
            variant="outlined"
            color="inherit"
            onClick={() => adjustTime(d)}
            sx={{ flex: 1, minWidth: 0, py: 0.4, fontSize: 12 }}
          >
            {d > 0 ? `+${d}m` : `${d}m`}
          </Button>
        ))}
      </Box>

      {/* Duration Slider */}
      <Box sx={{ width: '100%', px: 1.5, py: 1, borderRadius: 2, bgcolor: 'action.hover' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.25 }}>
          <Typography variant="caption" color="text.secondary">
            Duration
          </Typography>
          <Typography sx={{ fontWeight: 700 }} variant="caption">
            {Math.round(remainingSeconds / 60)}m
          </Typography>
        </Box>
        <Slider
          size="small"
          min={1}
          max={120}
          value={Math.min(120, Math.max(1, Math.round(remainingSeconds / 60)))}
          onChange={(_, val) => {
            const mins = val as number;
            setIsRunning(false);
            endTimeRef.current = null;
            setMode('custom');
            setTotalSeconds(mins * 60);
            setRemainingSeconds(mins * 60);
          }}
        />
      </Box>

      {/* Collapsible H:M:S */}
      <Collapse in={showCustom} sx={{ width: '100%' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, p: 1, borderRadius: 2, bgcolor: 'action.hover' }}>
          <TextField size="small" label="H" value={customH} onChange={(e) => setCustomH(e.target.value)} sx={{ flex: 1 }} />
          <TextField size="small" label="M" value={customM} onChange={(e) => setCustomM(e.target.value)} sx={{ flex: 1 }} />
          <TextField size="small" label="S" value={customS} onChange={(e) => setCustomS(e.target.value)} sx={{ flex: 1 }} />
          <Button size="small" variant="contained" onClick={applyCustomHMS}>
            Set
          </Button>
        </Box>
      </Collapse>

      {/* Start / Pause + Reset */}
      <Box sx={{ display: 'flex', gap: 1, width: '100%' }}>
        <Button
          variant="contained"
          color={isRunning ? 'warning' : 'primary'}
          fullWidth
          startIcon={isRunning ? <PauseRoundedIcon /> : <PlayArrowRoundedIcon />}
          onClick={toggleRun}
          sx={{ height: 40 }}
        >
          {isRunning ? 'Pause' : 'Start Focus'}
        </Button>
        <Tooltip title="Reset Timer">
          <IconButton onClick={handleReset} sx={{ borderRadius: 2, bgcolor: 'action.hover', width: 40, height: 40 }}>
            <RestartAltRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Daily Goal + Quick Ambient Sounds */}
      <Box sx={{ width: '100%', p: 1.5, borderRadius: 2, bgcolor: 'action.hover', display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography sx={{ fontWeight: 700 }} variant="caption">
            Daily Goal
          </Typography>
          <Chip label={`${completedToday} / 4`} size="small" color="primary" sx={{ height: 20, fontSize: 11, fontWeight: 700 }} />
        </Box>
        <Box sx={{ display: 'flex', gap: 0.75 }}>
          {[0, 1, 2, 3].map((i) => {
            const done = i < (completedToday % 4 || (completedToday > 0 ? 4 : 0));
            return (
              <Box
                key={i}
                sx={{
                  flex: 1,
                  height: 7,
                  borderRadius: 1,
                  bgcolor: done ? 'success.main' : 'action.disabledBackground'
                }}
              />
            );
          })}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pt: 0.5 }}>
          <Typography variant="caption" color="text.secondary">
            Sound
          </Typography>
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {(
              [
                { id: 'rain', label: 'Rain', icon: <GrainRoundedIcon sx={{ fontSize: 14 }} /> },
                { id: 'waves', label: 'Waves', icon: <WavesRoundedIcon sx={{ fontSize: 14 }} /> },
                { id: 'noise', label: 'Noise', icon: <GraphicEqRoundedIcon sx={{ fontSize: 14 }} /> }
              ] as const
            ).map((s) => (
              <Chip
                key={s.id}
                size="small"
                icon={s.icon}
                label={s.label}
                color={quickSound === s.id ? 'primary' : 'default'}
                onClick={() => {
                  if (quickSound === s.id) {
                    soundscapeEngine.stop();
                    setQuickSound(null);
                  } else {
                    soundscapeEngine.play(s.id);
                    setQuickSound(s.id);
                  }
                }}
                sx={{ cursor: 'pointer', fontSize: 11 }}
              />
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
