import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Collapse,
  IconButton,
  Slider,
  TextField,
  Tooltip,
  Typography,
  useTheme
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
import { FocusWeeklyChart } from './FocusWeeklyChart';

type TimerMode = 'pomodoro' | 'short' | 'long' | 'custom';

const MODES: { id: Exclude<TimerMode, 'custom'>; label: string }[] = [
  { id: 'pomodoro', label: 'Focus' },
  { id: 'short', label: 'Short' },
  { id: 'long', label: 'Long' }
];

export const FocusPane: React.FC = () => {
  const muiTheme = useTheme();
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
      {/* M3 Connected Mode Selector + Custom Toggle */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, width: '100%' }}>
        <Box sx={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '3px' }}>
          {MODES.map((mItem, idx) => {
            const active = mode === mItem.id;
            return (
              <Box
                key={mItem.id}
                onClick={() => switchMode(mItem.id)}
                sx={(theme) => ({
                  py: 0.9,
                  textAlign: 'center',
                  borderRadius: active ? '999px' : idx === 0 ? '20px 8px 8px 20px' : idx === 2 ? '8px 20px 20px 8px' : '8px',
                  fontSize: '0.78rem',
                  fontWeight: active ? 700 : 600,
                  cursor: 'pointer',
                  userSelect: 'none',
                  bgcolor: active ? theme.md3.secondaryContainer : theme.md3.surfaceContainer,
                  color: active ? theme.md3.onSecondaryContainer : 'text.secondary',
                  transition: 'all 0.16s ease'
                })}
              >
                {mItem.label}
              </Box>
            );
          })}
        </Box>
        <Tooltip title="Exact Custom Time (H:M:S)">
          <IconButton
            size="small"
            onClick={() => setShowCustom((v) => !v)}
            sx={(theme) => ({
              width: 38,
              height: 38,
              bgcolor: showCustom ? theme.md3.primaryContainer : theme.md3.surfaceContainer,
              color: showCustom ? theme.md3.onPrimaryContainer : 'text.primary'
            })}
          >
            <TuneRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Circular M3 Timer Gauge */}
      <Box
        sx={{
          position: 'relative',
          width: 168,
          height: 168,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <svg width="168" height="168" viewBox="0 0 160 160" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="80" cy="80" r="64" fill="none" stroke={muiTheme.md3.surfaceContainerHighest} strokeWidth="8" />
          <circle
            cx="80"
            cy="80"
            r="64"
            fill="none"
            stroke={muiTheme.palette.primary.main}
            strokeWidth="8"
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
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px', width: '100%' }}>
        {[-5, -1, 1, 5].map((d, idx) => (
          <Button
            key={d}
            size="small"
            onClick={() => adjustTime(d)}
            sx={(theme) => ({
              minWidth: 0,
              py: 0.65,
              fontSize: 12,
              borderRadius: idx === 0 ? '20px 8px 8px 20px' : idx === 3 ? '8px 20px 20px 8px' : '8px',
              bgcolor: theme.md3.surfaceContainer,
              color: 'text.primary',
              '&:hover': { bgcolor: theme.md3.surfaceContainerHigh }
            })}
          >
            {d > 0 ? `+${d}m` : `${d}m`}
          </Button>
        ))}
      </Box>

      {/* Duration Slider */}
      <Box sx={(theme) => ({ width: '100%', px: 2, py: 1.25, borderRadius: '22px', bgcolor: theme.md3.surfaceContainer })}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.25 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            Duration
          </Typography>
          <Typography sx={{ fontWeight: 700 }} variant="caption" color="primary.main">
            {Math.round(remainingSeconds / 60)}m
          </Typography>
        </Box>
        <Slider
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
        <Box sx={(theme) => ({ display: 'flex', alignItems: 'center', gap: 0.75, p: 1.25, borderRadius: '20px', bgcolor: theme.md3.surfaceContainer })}>
          <TextField size="small" label="H" value={customH} onChange={(e) => setCustomH(e.target.value)} sx={{ flex: 1, '& .MuiOutlinedInput-root': { borderRadius: '14px' } }} />
          <TextField size="small" label="M" value={customM} onChange={(e) => setCustomM(e.target.value)} sx={{ flex: 1, '& .MuiOutlinedInput-root': { borderRadius: '14px' } }} />
          <TextField size="small" label="S" value={customS} onChange={(e) => setCustomS(e.target.value)} sx={{ flex: 1, '& .MuiOutlinedInput-root': { borderRadius: '14px' } }} />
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
          sx={{ height: 44 }}
        >
          {isRunning ? 'Pause' : 'Start Focus'}
        </Button>
        <Tooltip title="Reset Timer">
          <IconButton
            onClick={() => switchMode(mode === 'custom' ? 'pomodoro' : mode)}
            sx={(theme) => ({ bgcolor: theme.md3.surfaceContainerHigh, width: 44, height: 44 })}
          >
            <RestartAltRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Daily Goal + Quick Ambient Sounds */}
      <Box
        sx={(theme) => ({
          width: '100%',
          p: 1.75,
          borderRadius: '22px',
          bgcolor: theme.md3.surfaceContainer,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.15
        })}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography sx={{ fontWeight: 700 }} variant="caption">
            Daily Goal
          </Typography>
          <Chip
            label={`${completedToday} / 4`}
            size="small"
            sx={(theme) => ({
              height: 22,
              fontSize: 11,
              fontWeight: 700,
              bgcolor: theme.md3.primaryContainer,
              color: theme.md3.onPrimaryContainer
            })}
          />
        </Box>
        <Box sx={{ display: 'flex', gap: 0.75 }}>
          {[0, 1, 2, 3].map((i) => {
            const done = i < (completedToday % 4 || (completedToday > 0 ? 4 : 0));
            return (
              <Box
                key={i}
                sx={(theme) => ({
                  flex: 1,
                  height: 8,
                  borderRadius: '999px',
                  bgcolor: done ? 'success.main' : theme.md3.surfaceContainerHighest
                })}
              />
            );
          })}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pt: 0.25 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            Sound
          </Typography>
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {(
              [
                { id: 'rain', label: 'Rain', icon: <GrainRoundedIcon sx={{ fontSize: 14 }} /> },
                { id: 'waves', label: 'Waves', icon: <WavesRoundedIcon sx={{ fontSize: 14 }} /> },
                { id: 'noise', label: 'Noise', icon: <GraphicEqRoundedIcon sx={{ fontSize: 14 }} /> }
              ] as const
            ).map((item) => {
              const on = quickSound === item.id;
              return (
                <Chip
                  key={item.id}
                  size="small"
                  icon={item.icon}
                  label={item.label}
                  onClick={() => {
                    if (on) {
                      soundscapeEngine.stop();
                      setQuickSound(null);
                    } else {
                      soundscapeEngine.play(item.id);
                      setQuickSound(item.id);
                    }
                  }}
                  sx={(theme) => ({
                    cursor: 'pointer',
                    fontSize: 11,
                    bgcolor: on ? theme.md3.secondaryContainer : theme.md3.surfaceContainerHigh,
                    color: on ? theme.md3.onSecondaryContainer : 'text.primary'
                  })}
                />
              );
            })}
          </Box>
        </Box>
      </Box>

      <FocusWeeklyChart todayCount={completedToday} />
    </Box>
  );
};
