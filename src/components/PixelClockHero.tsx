import React, { useEffect, useState } from 'react';
import { Box, Chip, Paper, Typography } from '@mui/material';
import { useApp } from '../context/AppContext';

export const PixelClockHero: React.FC = () => {
  const { settings, updateSettings, openPrompt } = useApp();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!settings.showClock) return null;

  const is12h = settings.timeFormat === '12';
  const rawHours = now.getHours();
  const hours = (is12h ? rawHours % 12 || 12 : rawHours).toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const seconds = now.getSeconds().toString().padStart(2, '0');
  const ampm = is12h ? (rawHours >= 12 ? 'PM' : 'AM') : '';
  const dateLabel = now.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });

  const salutation =
    rawHours >= 5 && rawHours < 12
      ? 'Good morning'
      : rawHours >= 12 && rawHours < 17
        ? 'Good afternoon'
        : rawHours >= 17 && rawHours < 22
          ? 'Good evening'
          : 'Good night';

  const clockFont =
    settings.clockStyle === 'editorial'
      ? '"Playfair Display", Georgia, serif'
      : '"Outfit", "Plus Jakarta Sans", sans-serif';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
      {settings.clockStyle === 'bento' ? (
        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25 }}>
          <Paper
            sx={(theme) => ({
              px: { xs: 2.5, md: 3.5 },
              py: { xs: 1.25, md: 1.5 },
              borderRadius: '26px',
              bgcolor: theme.md3.surfaceContainerHigh
            })}
          >
            <Typography
              sx={{
                fontFamily: clockFont,
                fontWeight: 800,
                fontSize: { xs: '3.2rem', md: '4.6rem' },
                lineHeight: 1,
                fontVariantNumeric: 'tabular-nums'
              }}
            >
              {hours}
            </Typography>
          </Paper>
          <Paper
            sx={(theme) => ({
              px: { xs: 2.5, md: 3.5 },
              py: { xs: 1.25, md: 1.5 },
              borderRadius: '26px',
              bgcolor: theme.md3.primaryContainer,
              color: theme.md3.onPrimaryContainer
            })}
          >
            <Typography
              sx={{
                fontFamily: clockFont,
                fontWeight: 800,
                fontSize: { xs: '3.2rem', md: '4.6rem' },
                lineHeight: 1,
                fontVariantNumeric: 'tabular-nums'
              }}
            >
              {minutes}
            </Typography>
          </Paper>
          {is12h && (
            <Chip
              label={ampm}
              size="small"
              sx={(theme) => ({
                bgcolor: theme.md3.tertiaryContainer,
                color: theme.md3.onTertiaryContainer,
                fontWeight: 700,
                height: 26
              })}
            />
          )}
        </Box>
      ) : (
        <Box
          sx={(theme) => ({
            display: 'inline-flex',
            alignItems: 'baseline',
            gap: 1.25,
            ...(settings.clockStyle === 'capsule'
              ? {
                  px: 3.5,
                  py: 1,
                  borderRadius: '999px',
                  bgcolor: theme.md3.primaryContainer,
                  color: theme.md3.onPrimaryContainer,
                  border: `1px solid ${theme.md3.outline}`,
                  backdropFilter: theme.md3.blurEnabled ? 'blur(24px)' : 'none'
                }
              : {})
          })}
        >
          <Typography
            component="div"
            sx={{
              fontFamily: clockFont,
              fontStyle: settings.clockStyle === 'editorial' ? 'italic' : 'normal',
              fontWeight: settings.clockStyle === 'minimal' ? 500 : 700,
              fontSize: { xs: '3.75rem', md: '5.5rem' },
              lineHeight: 0.95,
              letterSpacing: '-0.03em',
              fontVariantNumeric: 'tabular-nums'
            }}
          >
            <span>{hours}</span>
            <Box component="span" sx={{ mx: 0.35, opacity: 0.55 }}>
              :
            </Box>
            <Box
              component="span"
              sx={{
                color:
                  settings.clockStyle === 'capsule'
                    ? 'inherit'
                    : settings.clockExpressive
                      ? 'primary.main'
                      : 'inherit'
              }}
            >
              {minutes}
            </Box>
            {settings.showSeconds && (
              <Box component="span" sx={{ fontSize: '0.42em', opacity: 0.7, ml: 0.75 }}>
                :{seconds}
              </Box>
            )}
          </Typography>
          {is12h && (
            <Chip
              label={ampm}
              size="small"
              sx={(theme) => ({
                bgcolor: theme.md3.secondaryContainer,
                color: theme.md3.onSecondaryContainer,
                fontWeight: 700,
                height: 24,
                fontSize: '0.72rem'
              })}
            />
          )}
        </Box>
      )}

      {/* Pixel At-a-Glance Date + Greeting Pill */}
      <Paper
        sx={(theme) => ({
          display: 'inline-flex',
          alignItems: 'center',
          gap: 1,
          px: 2.25,
          py: 0.65,
          borderRadius: '999px',
          bgcolor: theme.md3.surfaceContainerLow
        })}
      >
        <Typography sx={{ fontWeight: 500 }} variant="body2" color="text.secondary">
          {dateLabel}
        </Typography>
        {settings.showGreeting && (
          <>
            <Typography variant="body2" color="text.secondary" sx={{ opacity: 0.45 }}>
              •
            </Typography>
            <Typography sx={{ fontWeight: 500 }} variant="body2" color="text.primary">
              {salutation},{' '}
              <Box
                component="span"
                onClick={() =>
                  openPrompt({
                    title: 'Personal Greeting Name',
                    message: 'Enter your name for greeting and local peer presence:',
                    defaultValue: settings.userName,
                    onConfirm: (val) => {
                      if (val.trim()) updateSettings({ userName: val.trim() });
                    }
                  })
                }
                sx={(theme) => ({
                  fontWeight: 700,
                  cursor: 'pointer',
                  px: 0.85,
                  py: 0.15,
                  borderRadius: '999px',
                  color: theme.md3.onPrimaryContainer,
                  bgcolor: theme.md3.primaryContainer,
                  '&:hover': { opacity: 0.88 }
                })}
              >
                {settings.userName}
              </Box>
            </Typography>
          </>
        )}
      </Paper>
    </Box>
  );
};
