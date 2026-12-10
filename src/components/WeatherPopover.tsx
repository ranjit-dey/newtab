import React from 'react';
import { Box, Button, Chip, Popover, Stack, Typography } from '@mui/material';
import WbSunnyRoundedIcon from '@mui/icons-material/WbSunnyRounded';
import CloudRoundedIcon from '@mui/icons-material/CloudRounded';
import GrainRoundedIcon from '@mui/icons-material/GrainRounded';
import AcUnitRoundedIcon from '@mui/icons-material/AcUnitRounded';
import ThunderstormRoundedIcon from '@mui/icons-material/ThunderstormRounded';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import WaterDropRoundedIcon from '@mui/icons-material/WaterDropRounded';
import AirRoundedIcon from '@mui/icons-material/AirRounded';
import WbTwilightRoundedIcon from '@mui/icons-material/WbTwilightRounded';
import { describeWmoCode } from '../services/weather';
import type { WeatherData } from '../types/app';

export function renderWeatherGlyph(code = 1, fontSize = 18) {
  if (code === 0) return <WbSunnyRoundedIcon sx={{ fontSize }} />;
  if (code >= 95) return <ThunderstormRoundedIcon sx={{ fontSize }} />;
  if (code >= 71 && code <= 77) return <AcUnitRoundedIcon sx={{ fontSize }} />;
  if (code >= 51) return <GrainRoundedIcon sx={{ fontSize }} />;
  return <CloudRoundedIcon sx={{ fontSize }} />;
}

interface WeatherPopoverProps {
  anchorEl: HTMLElement | null;
  weather: WeatherData | null;
  onClose: () => void;
  onChangeCity: () => void;
}

export const WeatherPopover: React.FC<WeatherPopoverProps> = ({
  anchorEl,
  weather,
  onClose,
  onChangeCity
}) => (
  <Popover
    open={Boolean(anchorEl)}
    anchorEl={anchorEl}
    onClose={onClose}
    anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
    transformOrigin={{ vertical: 'top', horizontal: 'left' }}
    sx={{ mt: 1 }}
  >
    <Box sx={{ width: 340, p: 2, display: 'flex', flexDirection: 'column', gap: 1.75 }}>
      {/* Current Summary Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={(theme) => ({
              width: 44,
              height: 44,
              borderRadius: '50%',
              bgcolor: theme.md3.primaryContainer,
              color: theme.md3.onPrimaryContainer,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            })}
          >
            {renderWeatherGlyph(weather?.code, 22)}
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 700, lineHeight: 1.1 }} variant="h5">
              {weather ? `${weather.temp}${weather.unit}` : '--°'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {weather ? `${weather.city} • ${describeWmoCode(weather.code)}` : 'Detecting forecast...'}
            </Typography>
          </Box>
        </Box>

        <Button
          size="small"
          startIcon={<LocationOnRoundedIcon sx={{ fontSize: 15 }} />}
          onClick={() => {
            onClose();
            onChangeCity();
          }}
          sx={(theme) => ({
            bgcolor: theme.md3.secondaryContainer,
            color: theme.md3.onSecondaryContainer
          })}
        >
          City
        </Button>
      </Box>

      {/* Detail Chips */}
      {weather && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
          <Chip
            size="small"
            icon={<WaterDropRoundedIcon sx={{ fontSize: 14 }} />}
            label={`${weather.humidity}% Humidity`}
            sx={(theme) => ({ bgcolor: theme.md3.surfaceContainer })}
          />
          <Chip
            size="small"
            icon={<AirRoundedIcon sx={{ fontSize: 14 }} />}
            label={`${weather.wind} km/h`}
            sx={(theme) => ({ bgcolor: theme.md3.surfaceContainer })}
          />
          {weather.uvIndex !== undefined && (
            <Chip
              size="small"
              icon={<WbSunnyRoundedIcon sx={{ fontSize: 14 }} />}
              label={`UV ${weather.uvIndex}`}
              sx={(theme) => ({ bgcolor: theme.md3.surfaceContainer })}
            />
          )}
          {weather.sunrise && weather.sunset && (
            <Chip
              size="small"
              icon={<WbTwilightRoundedIcon sx={{ fontSize: 14 }} />}
              label={`${weather.sunrise} / ${weather.sunset}`}
              sx={(theme) => ({ bgcolor: theme.md3.surfaceContainer })}
            />
          )}
        </Box>
      )}

      {/* Hourly Forecast Strip */}
      {weather?.hourly && weather.hourly.length > 0 && (
        <Box sx={(theme) => ({ p: 1.25, borderRadius: '20px', bgcolor: theme.md3.surfaceContainer })}>
          <Typography variant="caption" color="primary.main" sx={{ fontWeight: 700, display: 'block', mb: 1, px: 0.5 }}>
            Next Hours
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${weather.hourly.length}, 1fr)`, gap: 0.5, textAlign: 'center' }}>
            {weather.hourly.map((h) => (
              <Box key={h.time} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.4 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.66rem' }}>
                  {h.time.slice(11, 16)}
                </Typography>
                {renderWeatherGlyph(h.code, 16)}
                <Typography variant="caption" sx={{ fontWeight: 700, fontSize: '0.74rem', fontVariantNumeric: 'tabular-nums' }}>
                  {h.temp}°
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      )}

      {/* 5-Day Forecast */}
      {weather?.daily && weather.daily.length > 0 && (
        <Stack spacing={0.5} sx={(theme) => ({ p: 1.25, borderRadius: '20px', bgcolor: theme.md3.surfaceContainer })}>
          <Typography variant="caption" color="primary.main" sx={{ fontWeight: 700, px: 0.5, mb: 0.25 }}>
            5-Day Outlook
          </Typography>
          {weather.daily.map((d, idx) => {
            const label =
              idx === 0
                ? 'Today'
                : new Date(`${d.date}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' });
            return (
              <Box
                key={d.date}
                sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 0.75, py: 0.45 }}
              >
                <Typography variant="caption" sx={{ fontWeight: 600, width: 46 }}>
                  {label}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  {renderWeatherGlyph(d.code, 15)}
                  {typeof d.precipChance === 'number' && d.precipChance > 0 && (
                    <Typography variant="caption" color="primary.main" sx={{ fontSize: '0.68rem', fontWeight: 600 }}>
                      {d.precipChance}%
                    </Typography>
                  )}
                </Box>
                <Typography variant="caption" sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                  {d.max}°{' '}
                  <Box component="span" sx={{ opacity: 0.55, fontWeight: 500 }}>
                    / {d.min}°
                  </Box>
                </Typography>
              </Box>
            );
          })}
        </Stack>
      )}
    </Box>
  </Popover>
);
