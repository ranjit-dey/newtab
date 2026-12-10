import React from 'react';
import { Avatar, Box, Button, Stack, Typography } from '@mui/material';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import TabRoundedIcon from '@mui/icons-material/TabRounded';
import { useApp } from '../../context/AppContext';
import { SEARCH_ENGINES, type SearchEngineKey } from '../../types/app';
import { ConnectedSegmentedRow, M3SectionTitle, PreviewOptionCard } from './SettingsShared';

export const SearchWeatherSection: React.FC = () => {
  const { settings, updateSettings, setCityPickerOpen, weather } = useApp();

  return (
    <Stack spacing={3}>
      <Box>
        <M3SectionTitle>Default Search &amp; AI Engine</M3SectionTitle>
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
        <M3SectionTitle>Shortcut Link Opening Behavior</M3SectionTitle>
        <ConnectedSegmentedRow<'new' | 'same'>
          value={settings.openLinksNewTab ? 'new' : 'same'}
          onChange={(val) => updateSettings({ openLinksNewTab: val === 'new' })}
          options={[
            { value: 'new', label: 'New Tab', sublabel: 'Keeps dashboard open', icon: <OpenInNewRoundedIcon fontSize="small" /> },
            { value: 'same', label: 'Same Tab', sublabel: 'Navigate directly', icon: <TabRoundedIcon fontSize="small" /> }
          ]}
        />
      </Box>

      <Box>
        <M3SectionTitle>Weather Unit &amp; Location</M3SectionTitle>
        <ConnectedSegmentedRow<'c' | 'f'>
          value={settings.weatherUnit}
          onChange={(weatherUnit) => updateSettings({ weatherUnit })}
          options={[
            { value: 'c', label: '24°C', sublabel: 'Celsius (Metric)' },
            { value: 'f', label: '75°F', sublabel: 'Fahrenheit (Imperial)' }
          ]}
        />
        <Button
          startIcon={<LocationOnRoundedIcon />}
          onClick={() => setCityPickerOpen(true)}
          sx={(theme) => ({
            mt: 1.5,
            bgcolor: theme.md3.primaryContainer,
            color: theme.md3.onPrimaryContainer
          })}
        >
          Change City ({weather?.city || 'Auto-detect'})
        </Button>
      </Box>
    </Stack>
  );
};
