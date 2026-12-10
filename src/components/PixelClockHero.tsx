import React, { useEffect, useState } from 'react';
import { Box, Chip, Paper, Typography, useTheme } from '@mui/material';
import { useApp } from '../context/AppContext';

export const PixelClockHero: React.FC = () => {
  const muiTheme = useTheme();
  const { settings, updateSettings, openPrompt } = useApp();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!settings.showClock) return null;

  const is12h = settings.timeFormat === '12';
  const rawHours = now.getHours();
  const rawMins = now.getMinutes();
  const rawSecs = now.getSeconds();
  const hours = (is12h ? rawHours % 12 || 12 : rawHours).toString().padStart(2, '0');
  const minutes = rawMins.toString().padStart(2, '0');
  const seconds = rawSecs.toString().padStart(2, '0');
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

  const primaryTextColor = settings.clockColor || muiTheme.palette.text.primary;
  const minuteColor = settings.clockColor
    ? settings.clockColor
    : settings.clockExpressive
      ? muiTheme.palette.primary.main
      : primaryTextColor;

  // Analog hand angles
  const secAngle = rawSecs * 6;
  const minAngle = rawMins * 6 + rawSecs * 0.1;
  const hourAngle = (rawHours % 12) * 30 + rawMins * 0.5;

  // Ring progress for 'ring' dial
  const ringR = 72;
  const ringCirc = 2 * Math.PI * ringR;
  const ringOffset = ringCirc * (1 - rawSecs / 60);

  return (
    <Box
      data-ctx="clock"
      sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}
    >
      {settings.clockStyle === 'analog' ? (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 152,
              height: 152,
              borderRadius: '50%',
              bgcolor: muiTheme.md3.surfaceContainerLow,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 28px rgba(0, 0, 0, 0.18)'
            }}
          >
            <svg width="144" height="144" viewBox="0 0 144 144">
              {Array.from({ length: 12 }).map((_, i) => (
                <line
                  key={i}
                  x1="72"
                  y1="10"
                  x2="72"
                  y2={i % 3 === 0 ? '18' : '14'}
                  stroke={primaryTextColor}
                  strokeOpacity={i % 3 === 0 ? 0.75 : 0.35}
                  strokeWidth={i % 3 === 0 ? 2.5 : 1.5}
                  strokeLinecap="round"
                  transform={`rotate(${i * 30} 72 72)`}
                />
              ))}
              <line
                x1="72"
                y1="72"
                x2="72"
                y2="36"
                stroke={primaryTextColor}
                strokeWidth="4.5"
                strokeLinecap="round"
                transform={`rotate(${hourAngle} 72 72)`}
              />
              <line
                x1="72"
                y1="72"
                x2="72"
                y2="22"
                stroke={muiTheme.palette.primary.main}
                strokeWidth="3.2"
                strokeLinecap="round"
                transform={`rotate(${minAngle} 72 72)`}
              />
              {settings.showSeconds && (
                <line
                  x1="72"
                  y1="82"
                  x2="72"
                  y2="18"
                  stroke={muiTheme.md3.tertiary}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  transform={`rotate(${secAngle} 72 72)`}
                />
              )}
              <circle cx="72" cy="72" r="4.5" fill={muiTheme.palette.primary.main} />
            </svg>
          </Box>
        </Box>
      ) : settings.clockStyle === 'ring' ? (
        <Box sx={{ position: 'relative', width: 164, height: 164, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="164" height="164" viewBox="0 0 164 164" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="82" cy="82" r={ringR} fill="none" stroke={muiTheme.md3.surfaceContainerHighest} strokeWidth="6" />
            <circle
              cx="82"
              cy="82"
              r={ringR}
              fill="none"
              stroke={settings.clockColor || muiTheme.palette.primary.main}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={ringCirc}
              strokeDashoffset={ringOffset}
              style={{ transition: 'stroke-dashoffset 0.3s ease' }}
            />
          </svg>
          <Box sx={{ position: 'absolute', textAlign: 'center' }}>
            <Typography
              sx={{
                fontFamily: clockFont,
                fontWeight: 700,
                fontSize: '2.15rem',
                lineHeight: 1,
                color: primaryTextColor,
                fontVariantNumeric: 'tabular-nums'
              }}
            >
              {hours}:{minutes}
            </Typography>
            {is12h && (
              <Typography variant="caption" sx={{ fontWeight: 700, color: muiTheme.palette.primary.main }}>
                {ampm}
              </Typography>
            )}
          </Box>
        </Box>
      ) : settings.clockStyle === 'stacked' ? (
        <Box sx={{ display: 'inline-flex', alignItems: 'flex-end', gap: 1 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: 0.85 }}>
            <Typography
              sx={{
                fontFamily: clockFont,
                fontWeight: 800,
                fontSize: { xs: '3.2rem', md: '4.4rem' },
                lineHeight: 0.86,
                letterSpacing: '-0.04em',
                color: primaryTextColor,
                fontVariantNumeric: 'tabular-nums'
              }}
            >
              {hours}
            </Typography>
            <Typography
              sx={{
                fontFamily: clockFont,
                fontWeight: 800,
                fontSize: { xs: '3.2rem', md: '4.4rem' },
                lineHeight: 0.86,
                letterSpacing: '-0.04em',
                color: settings.clockColor || muiTheme.palette.primary.main,
                fontVariantNumeric: 'tabular-nums'
              }}
            >
              {minutes}
            </Typography>
          </Box>
          {is12h && (
            <Chip
              label={ampm}
              size="small"
              sx={{
                bgcolor: muiTheme.md3.secondaryContainer,
                color: muiTheme.md3.onSecondaryContainer,
                fontWeight: 700,
                height: 24,
                mb: 0.75
              }}
            />
          )}
        </Box>
      ) : settings.clockStyle === 'bento' ? (
        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25 }}>
          <Paper
            sx={{
              px: { xs: 2.5, md: 3.5 },
              py: { xs: 1.25, md: 1.5 },
              borderRadius: '26px',
              bgcolor: muiTheme.md3.surfaceContainerHigh
            }}
          >
            <Typography
              sx={{
                fontFamily: clockFont,
                fontWeight: 800,
                fontSize: { xs: '3.2rem', md: '4.6rem' },
                lineHeight: 1,
                color: primaryTextColor,
                fontVariantNumeric: 'tabular-nums'
              }}
            >
              {hours}
            </Typography>
          </Paper>
          <Paper
            sx={{
              px: { xs: 2.5, md: 3.5 },
              py: { xs: 1.25, md: 1.5 },
              borderRadius: '26px',
              bgcolor: muiTheme.md3.primaryContainer,
              color: settings.clockColor || muiTheme.md3.onPrimaryContainer
            }}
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
              sx={{
                bgcolor: muiTheme.md3.primaryContainer,
                color: muiTheme.md3.onPrimaryContainer,
                fontWeight: 700,
                height: 26
              }}
            />
          )}
        </Box>
      ) : (
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'baseline',
            gap: 1.25,
            ...(settings.clockStyle === 'capsule'
              ? {
                  px: 3.5,
                  py: 1,
                  borderRadius: '999px',
                  bgcolor: muiTheme.md3.primaryContainer,
                  color: settings.clockColor || muiTheme.md3.onPrimaryContainer,
                  border: `1px solid ${muiTheme.md3.outline}`,
                  backdropFilter: muiTheme.md3.blurEnabled ? 'blur(24px)' : 'none'
                }
              : {})
          }}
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
              fontVariantNumeric: 'tabular-nums',
              ...(settings.clockStyle === 'outline'
                ? {
                    color: 'transparent',
                    WebkitTextStroke: `2.5px ${primaryTextColor}`
                  }
                : {
                    color: settings.clockStyle === 'capsule' ? 'inherit' : primaryTextColor
                  })
            }}
          >
            <span>{hours}</span>
            <Box component="span" sx={{ mx: 0.35, opacity: 0.55 }}>
              :
            </Box>
            <Box
              component="span"
              sx={
                settings.clockStyle === 'outline'
                  ? {
                      color: 'transparent',
                      WebkitTextStroke: `2.5px ${settings.clockColor || muiTheme.palette.primary.main}`
                    }
                  : {
                      color: settings.clockStyle === 'capsule' ? 'inherit' : minuteColor
                    }
              }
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
              sx={{
                bgcolor: muiTheme.md3.secondaryContainer,
                color: muiTheme.md3.onSecondaryContainer,
                fontWeight: 700,
                height: 24,
                fontSize: '0.72rem'
              }}
            />
          )}
        </Box>
      )}

      {/* Pixel At-a-Glance Date + Greeting Pill */}
      <Paper
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 1,
          px: 2.25,
          py: 0.65,
          borderRadius: '999px',
          bgcolor: muiTheme.md3.surfaceContainerLow
        }}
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
                sx={{
                  fontWeight: 700,
                  cursor: 'pointer',
                  px: 0.85,
                  py: 0.15,
                  borderRadius: '999px',
                  color: muiTheme.md3.onPrimaryContainer,
                  bgcolor: muiTheme.md3.primaryContainer,
                  '&:hover': { opacity: 0.88 }
                }}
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
