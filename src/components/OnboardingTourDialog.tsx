import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
  Grow,
  IconButton,
  Stack,
  TextField,
  Typography,
  keyframes
} from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import MouseRoundedIcon from '@mui/icons-material/MouseRounded';
import KeyboardCommandKeyRoundedIcon from '@mui/icons-material/KeyboardCommandKeyRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import { useApp } from '../context/AppContext';
import { MD3_PALETTES, type Md3PaletteKey } from '../theme/tokens';
import { OnboardingArtwork } from './OnboardingArtwork';

const stepEnter = keyframes`
  from { opacity: 0; transform: translateY(10px) scale(0.985); }
  to { opacity: 1; transform: translateY(0) scale(1); }
`;

interface TourStep {
  badge: string;
  title: string;
  description: string;
  highlights: string[];
}

const TOUR_STEPS: TourStep[] = [
  {
    badge: 'Welcome',
    title: 'Your calm, organized New Tab',
    description:
      'Everything you need to start your day—clean shortcuts, focus tools, and quick messages—without clutter or sign-ups.',
    highlights: [
      'Private by default: your bookmarks, notes, and tasks stay right on your device.',
      'Tailored look: pick dark or light mode and a color palette you enjoy.'
    ]
  },
  {
    badge: 'Home & Search',
    title: 'Clock, smart search & quick shortcuts',
    description:
      'See the time in multiple styles, search Google or popular AI tools from one bar, calculate quick math or currency conversions, and pin your favorite sites.',
    highlights: [
      'Switch search engines or open your browser tabs and bookmarks from one search bar.',
      'Drag and reorder your favorite quick-link tiles right underneath Search.'
    ]
  },
  {
    badge: 'Organization',
    title: 'Pages & visual bookmark boards',
    description:
      'Group links into neat boards by topic—like Work, Study, or Shopping. Switch between separate pages anytime, and restore removed links from Trash.',
    highlights: [
      'Drag bookmarks smoothly between boards to keep projects tidy.',
      'Toggle Pages, Boards, or shortcut names on or off anytime in Settings.'
    ]
  },
  {
    badge: 'Sidebar Tools',
    title: 'Focus timer, tasks, notes & calm audio',
    description:
      'Open the right sidebar whenever you want to get things done without switching apps or leaving your browser.',
    highlights: [
      'Focus Timer: customizable Pomodoro work & break timer with soothing chimes.',
      'Tasks, Notes & Sounds: track today’s main goal, jot auto-saving notes, and play rain or ocean sounds.'
    ]
  },
  {
    badge: 'Connected',
    title: 'Chat with friends & stay within reach',
    description:
      'Use Pulse in the sidebar to ping or chat with friends nearby—messages sent while you are away wait safely and arrive as soon as you come back online.',
    highlights: [
      'Bottom-right dock: while browsing other websites, click New Tab or reply to messages without losing your place.'
    ]
  }
];

const QUICK_PALETTES: Exclude<Md3PaletteKey, 'monet'>[] = ['plum', 'ocean', 'sage', 'amber', 'slate'];

export const OnboardingTourDialog: React.FC = () => {
  const { onboardingOpen, setOnboardingOpen, settings, updateSettings, resolvedMode } = useApp();
  const [step, setStep] = useState(0);
  const [nameInput, setNameInput] = useState(settings.userName || '');

  useEffect(() => {
    if (onboardingOpen) {
      setStep(0);
      setNameInput(settings.userName || '');
    }
  }, [onboardingOpen, settings.userName]);

  const finishTour = () => {
    const cleanName = nameInput.trim();
    updateSettings({
      onboardingCompleted: true,
      ...(cleanName ? { userName: cleanName } : {})
    });
    setOnboardingOpen(false);
  };

  useEffect(() => {
    if (!onboardingOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target && ['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;
      if (e.key === 'ArrowRight') {
        setStep((prev) => Math.min(TOUR_STEPS.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setStep((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onboardingOpen]);

  const current = TOUR_STEPS[step];
  const isFirst = step === 0;
  const isLast = step === TOUR_STEPS.length - 1;

  return (
    <Dialog
      open={onboardingOpen}
      onClose={finishTour}
      maxWidth="sm"
      fullWidth
      slots={{ transition: Grow }}
      slotProps={{
        paper: {
          sx: (theme) => ({
            borderRadius: '32px',
            overflow: 'hidden',
            bgcolor: theme.md3.surfaceContainer,
            backdropFilter: theme.md3.blurEnabled ? 'blur(34px) saturate(160%)' : 'none',
            WebkitBackdropFilter: theme.md3.blurEnabled ? 'blur(34px) saturate(160%)' : 'none',
            border: `1px solid ${theme.md3.outlineVariant}`
          })
        }
      }}
    >
      <DialogContent sx={{ p: { xs: 2.5, sm: 3.5 }, display: 'flex', flexDirection: 'column', gap: 2.25 }}>
        {/* Header: Progress dots & Skip */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Chip
            size="small"
            label={`${step + 1} of ${TOUR_STEPS.length} • ${current.badge}`}
            sx={(theme) => ({
              fontWeight: 700,
              fontSize: '0.72rem',
              bgcolor: theme.md3.primaryContainer,
              color: theme.md3.onPrimaryContainer
            })}
          />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Button size="small" color="inherit" onClick={finishTour} sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>
              Skip tour
            </Button>
            <IconButton
              size="small"
              onClick={finishTour}
              sx={(theme) => ({ bgcolor: theme.md3.surfaceContainerHigh })}
            >
              <CloseRoundedIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>

        {/* Animated Content Body */}
        <Box
          key={step}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            animation: `${stepEnter} 320ms cubic-bezier(0.2, 0, 0, 1)`
          }}
        >
          <OnboardingArtwork step={step} />

          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: '-0.02em', mb: 0.75 }}>
              {current.title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
              {current.description}
            </Typography>
          </Box>

          {/* Interactive Quick Personalization on Step 1 */}
          {step === 0 ? (
            <Box
              sx={(theme) => ({
                p: 2,
                borderRadius: '22px',
                bgcolor: theme.md3.surfaceContainerLow,
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5
              })}
            >
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} sx={{ alignItems: { sm: 'center' } }}>
                <TextField
                  size="small"
                  label="Your First Name"
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    if (e.target.value.trim()) updateSettings({ userName: e.target.value.trim() });
                  }}
                  sx={{ flex: 1, '& .MuiOutlinedInput-root': { borderRadius: '14px' } }}
                />
                <Box sx={{ display: 'inline-flex', gap: '4px' }}>
                  {(
                    [
                      { id: 'dark', label: 'Dark', icon: <DarkModeRoundedIcon sx={{ fontSize: 16 }} /> },
                      { id: 'light', label: 'Light', icon: <LightModeRoundedIcon sx={{ fontSize: 16 }} /> }
                    ] as const
                  ).map((m) => {
                    const active = resolvedMode === m.id;
                    return (
                      <Button
                        key={m.id}
                        size="small"
                        startIcon={m.icon}
                        onClick={() => updateSettings({ themeMode: m.id })}
                        sx={(theme) => ({
                          px: 1.5,
                          height: 40,
                          borderRadius: '14px',
                          bgcolor: active ? theme.md3.secondaryContainer : theme.md3.surfaceContainerHigh,
                          color: active ? theme.md3.onSecondaryContainer : 'text.secondary'
                        })}
                      >
                        {m.label}
                      </Button>
                    );
                  })}
                </Box>
              </Stack>

              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Choose a color vibe:
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {QUICK_PALETTES.map((key) => {
                    const tone = MD3_PALETTES[key][resolvedMode];
                    const selected = settings.md3Palette === key;
                    return (
                      <Box
                        key={key}
                        onClick={() => updateSettings({ md3Palette: key })}
                        title={MD3_PALETTES[key].label}
                        sx={{
                          width: 28,
                          height: 28,
                          borderRadius: '50%',
                          cursor: 'pointer',
                          bgcolor: tone.primaryContainer,
                          border: selected ? `3px solid ${tone.primary}` : '2px solid transparent',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'transform 0.16s ease',
                          '&:hover': { transform: 'scale(1.1)' }
                        }}
                      >
                        {selected && <CheckRoundedIcon sx={{ fontSize: 14, color: tone.onPrimaryContainer }} />}
                      </Box>
                    );
                  })}
                </Box>
              </Box>
            </Box>
          ) : (
            <Stack spacing={1}>
              {current.highlights.map((text) => (
                <Box
                  key={text}
                  sx={(theme) => ({
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 1.25,
                    p: 1.4,
                    borderRadius: '18px',
                    bgcolor: theme.md3.surfaceContainerLow
                  })}
                >
                  <Box
                    sx={(theme) => ({
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      flexShrink: 0,
                      mt: '1px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: theme.md3.primaryContainer,
                      color: theme.md3.onPrimaryContainer
                    })}
                  >
                    <CheckRoundedIcon sx={{ fontSize: 13 }} />
                  </Box>
                  <Typography variant="body2" sx={{ fontSize: '0.84rem', lineHeight: 1.45 }}>
                    {text}
                  </Typography>
                </Box>
              ))}
            </Stack>
          )}

          {/* Handy Shortcuts Strip on Final Step */}
          {isLast && (
            <Box
              sx={(theme) => ({
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 1,
                p: 1.25,
                borderRadius: '18px',
                bgcolor: theme.md3.surfaceContainerHigh
              })}
            >
              {[
                { icon: <MouseRoundedIcon sx={{ fontSize: 16 }} />, label: 'Right-click', sub: 'Quick actions' },
                { icon: <KeyboardCommandKeyRoundedIcon sx={{ fontSize: 16 }} />, label: 'Cmd / Ctrl + K', sub: 'Quick jump' },
                { icon: <TuneRoundedIcon sx={{ fontSize: 16 }} />, label: 'Settings', sub: 'Toggle anything' }
              ].map((tip) => (
                <Box key={tip.label} sx={{ textAlign: 'center', py: 0.5 }}>
                  <Box color="primary.main" sx={{ display: 'flex', justifyContent: 'center', mb: 0.35 }}>
                    {tip.icon}
                  </Box>
                  <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', lineHeight: 1.2 }}>
                    {tip.label}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem' }}>
                    {tip.sub}
                  </Typography>
                </Box>
              ))}
            </Box>
          )}
        </Box>

        {/* Footer: M3 Animated Dots + Back / Next Buttons */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pt: 0.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            {TOUR_STEPS.map((t, idx) => {
              const active = idx === step;
              return (
                <Box
                  key={t.badge}
                  onClick={() => setStep(idx)}
                  sx={(theme) => ({
                    width: active ? 28 : 9,
                    height: 9,
                    borderRadius: '999px',
                    cursor: 'pointer',
                    bgcolor: active ? theme.palette.primary.main : theme.md3.outlineVariant,
                    transition: 'width 260ms cubic-bezier(0.2, 0, 0, 1), background-color 200ms ease'
                  })}
                />
              );
            })}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {!isFirst && (
              <Button
                startIcon={<ArrowBackRoundedIcon fontSize="small" />}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                sx={(theme) => ({
                  bgcolor: theme.md3.surfaceContainerHigh,
                  color: 'text.primary'
                })}
              >
                Back
              </Button>
            )}
            <Button
              variant="contained"
              endIcon={isLast ? <CheckRoundedIcon fontSize="small" /> : <ArrowForwardRoundedIcon fontSize="small" />}
              onClick={isLast ? finishTour : () => setStep((s) => Math.min(TOUR_STEPS.length - 1, s + 1))}
              sx={{ px: 2.5 }}
            >
              {isLast ? 'Get Started' : 'Next'}
            </Button>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
};
