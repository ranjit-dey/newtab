import React from 'react';
import { Avatar, Box, Button, Stack, Typography } from '@mui/material';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import TabRoundedIcon from '@mui/icons-material/TabRounded';
import { useApp } from '../../context/AppContext';
import { SEARCH_ENGINES, type SearchEngineKey } from '../../types/app';
import { PreviewOptionCard } from './SettingsShared';

export const SearchWeatherSection: React.FC = () => {
  const { settings, updateSettings, setCityPickerOpen, weather } = useApp();

  return (
    <Stack spacing={3}>
      <Box>
        <Typography sx={{ fontWeight: 700 }} variant="subtitle2" gutterBottom>
          Default Search & AI Engine
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 1 }}>
          {(Object.keys(SEARCH_ENGINES) as SearchEngineKey[]).map((key) => {
            const engine = SEARCH_ENGINES[key];
            return (
              <PreviewOptionCard
                key={key}
                selected={settings.searchEngine === key}
                onClick={() => updateSettings({ searchEngine: key })}
                sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}
              >
                <Avatar
                  src={`https://www.google.com/s2/favicons?domain=${engine.domain}&sz=64`}
                  alt={engine.name}
                  sx={{ width: 22, height: 22, bgcolor: 'background.paper', borderRadius: 1 }}
                >
                  {engine.name.charAt(0)}
                </Avatar>
                <Typography sx={{ fontWeight: 600 }} variant="body2" noWrap>
                  {engine.name}
                </Typography>
              </PreviewOptionCard>
            );
          })}
        </Box>
      </Box>

      <Box>
        <Typography sx={{ fontWeight: 700 }} variant="subtitle2" gutterBottom>
          Shortcut Link Opening Behavior
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.25 }}>
          <PreviewOptionCard
            selected={settings.openLinksNewTab}
            onClick={() => updateSettings({ openLinksNewTab: true })}
            sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}
          >
            <OpenInNewRoundedIcon fontSize="small" color="primary" />
            <Box>
              <Typography sx={{ fontWeight: 700 }} variant="body2">
                Open in New Tab
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Keeps dashboard open
              </Typography>
            </Box>
          </PreviewOptionCard>
          <PreviewOptionCard
            selected={!settings.openLinksNewTab}
            onClick={() => updateSettings({ openLinksNewTab: false })}
            sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}
          >
            <TabRoundedIcon fontSize="small" color="primary" />
            <Box>
              <Typography sx={{ fontWeight: 700 }} variant="body2">
                Same Tab
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Navigate directly
              </Typography>
            </Box>
          </PreviewOptionCard>
        </Box>
      </Box>

      <Box>
        <Typography sx={{ fontWeight: 700 }} variant="subtitle2" gutterBottom>
          Weather Unit & Location
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.25, mb: 1.5 }}>
          <PreviewOptionCard
            selected={settings.weatherUnit === 'c'}
            onClick={() => updateSettings({ weatherUnit: 'c' })}
            sx={{ textAlign: 'center' }}
          >
            <Typography sx={{ fontWeight: 700 }} variant="h6">
              24°C
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Celsius (Metric)
            </Typography>
          </PreviewOptionCard>
          <PreviewOptionCard
            selected={settings.weatherUnit === 'f'}
            onClick={() => updateSettings({ weatherUnit: 'f' })}
            sx={{ textAlign: 'center' }}
          >
            <Typography sx={{ fontWeight: 700 }} variant="h6">
              75°F
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Fahrenheit (Imperial)
            </Typography>
          </PreviewOptionCard>
        </Box>
        <Button variant="outlined" startIcon={<LocationOnRoundedIcon />} onClick={() => setCityPickerOpen(true)}>
          Change City ({weather?.city || 'Auto-detect'})
        </Button>
      </Box>
    </Stack>
  );
};
