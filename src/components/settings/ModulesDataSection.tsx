import React, { useRef } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import UploadFileRoundedIcon from '@mui/icons-material/UploadFileRounded';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import { useApp } from '../../context/AppContext';
import { useNotify } from '../../context/NotificationContext';
import { DEFAULT_SETTINGS } from '../../types/app';
import { StorageService } from '../../services/storage';
import { M3SectionTitle, ToggleSettingRow } from './SettingsShared';

const BACKUP_KEYS = [
  'settings',
  'workspace_pages',
  'workspace_active_page',
  'workspace_trash',
  'workspace_privacy_blur',
  'workspace_compact_mode',
  'quick_dock_links',
  'world_clock_zones',
  'custom_rss_url',
  'google_apps_favorites',
  'todos',
  'habits',
  'habits_last_date',
  'dailyFocus_text',
  'dailyFocus_completed',
  'dailyFocus_date',
  'dailyFocus_streak',
  'notesList',
  'activeNoteId',
  'recentSearches',
  'cachedWeather',
  'customLocation'
];

export const ModulesSection: React.FC = () => {
  const { settings, updateSettings } = useApp();

  const modules: readonly [keyof typeof settings, string, string][] = [
    ['showSidebar', 'Right Navigation Sidebar', 'Show docked Material 3 navigation rail on right edge'],
    ['showWeather', 'Weather Forecast Pill', 'Header temperature with hourly & 5-day outlook popover'],
    ['showClock', 'Hero Clock & Date', 'Main expressive timepiece and date pill'],
    ['showGreeting', 'Personalized Greeting', 'Time-of-day salutation with editable name'],
    ['showWorldClock', 'World Clock Strip', 'Multi-timezone horizontal clock pills below hero'],
    ['showSearch', 'Search Omnibar', 'Web search, Chrome tabs/bookmarks, math & unit converter'],
    ['showQuickDock', 'Quick Shortcuts Row (Below Search)', 'Drag-to-reorder shortcuts row directly below search bar'],
    ['showShortcutNames', 'Show Shortcut Labels', 'Display titles under shortcut icons & board items'],
    ['showShortcutIndexes', 'Show Keyboard Badges (Alt + 1..9)', 'Quick-launch badges on shortcuts row below search'],
    ['showPagesBar', 'Workspace Pages Bar', 'Switch between workspace pages above your boards'],
    ['showShortcuts', 'Visual Bookmark Boards', 'Drag-and-drop bookmark board collections'],
    ['showQuotes', 'Daily Quote Footer', 'Curated wisdom pill at bottom of canvas'],
    ['showNewsFeed', 'Tech & RSS Digest in Sidebar', 'Hacker News, Dev.to & custom RSS feed reader'],
    ['showLocalFriend', 'Productivity Panes (Pulse, Focus, Tasks, Notes, Sounds)', 'Show collaborative & focus modules in sidebar'],
    ['showFloatingDock', 'Bottom-Right New Tab & Pulse Dock on Other Tabs', 'Show floating New Tab shortcut & live Pulse chat bar on other websites']
  ];

  return (
    <Box>
      <M3SectionTitle>Visible Workspace Modules</M3SectionTitle>
      <Stack spacing={1.25}>
        {modules.map(([key, label, desc]) => (
          <ToggleSettingRow
            key={key}
            title={label}
            description={desc}
            checked={Boolean(settings[key])}
            onChange={(checked) => updateSettings({ [key]: checked })}
          />
        ))}
      </Stack>
    </Box>
  );
};

export const DataBackupSection: React.FC = () => {
  const { resetAllSettings, openPrompt, setSettingsOpen, setOnboardingOpen } = useApp();
  const { notify } = useNotify();
  const backupFileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    const data = await StorageService.get<Record<string, unknown>>(BACKUP_KEYS);
    const payload = { version: 2, exportedAt: new Date().toISOString(), data };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `newtab-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify({ title: 'Backup Exported', message: 'Full settings & workspace backup downloaded.', type: 'success' });
  };

  const handleImport = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text()) as { data?: Record<string, unknown> };
      const payloadData = parsed?.data && typeof parsed.data === 'object' ? parsed.data : parsed;
      if (!payloadData || typeof payloadData !== 'object') throw new Error('Invalid JSON backup structure');
      await StorageService.set(payloadData as Record<string, unknown>);
      notify({ title: 'Backup Restored', message: 'Reloading workspace with restored data...', type: 'success' });
      window.setTimeout(() => window.location.reload(), 650);
    } catch {
      notify({ title: 'Import Failed', message: 'Selected file is not a valid New Tab backup JSON.', type: 'warning' });
    }
  };

  return (
    <Stack spacing={2.5}>
      <Box sx={(theme) => ({ p: 2.5, borderRadius: '24px', bgcolor: theme.md3.surfaceContainer })}>
        <M3SectionTitle>Welcome Guide</M3SectionTitle>
        <Typography sx={{ display: 'block', mb: 2 }} variant="body2" color="text.secondary">
          Replay the interactive walkthrough covering quick links, visual boards, focus tools, and Pulse chat.
        </Typography>
        <Button
          variant="contained"
          startIcon={<AutoAwesomeRoundedIcon />}
          onClick={() => {
            setSettingsOpen(false);
            setOnboardingOpen(true);
          }}
        >
          Open Welcome Tour
        </Button>
      </Box>

      <Box sx={(theme) => ({ p: 2.5, borderRadius: '24px', bgcolor: theme.md3.surfaceContainer })}>
        <M3SectionTitle>Backup &amp; Restore</M3SectionTitle>
        <Typography sx={{ display: 'block', mb: 2.25 }} variant="body2" color="text.secondary">
          Export or restore all settings, Workspace pages, boards, tasks, habits, and notes as a single JSON archive. Zero cloud login required.
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25}>
          <Button variant="contained" startIcon={<DownloadRoundedIcon />} onClick={handleExport}>
            Export Full Backup (.json)
          </Button>
          <input
            ref={backupFileInputRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImport(file);
              e.target.value = '';
            }}
          />
          <Button
            startIcon={<UploadFileRoundedIcon />}
            onClick={() => backupFileInputRef.current?.click()}
            sx={(theme) => ({
              bgcolor: theme.md3.secondaryContainer,
              color: theme.md3.onSecondaryContainer
            })}
          >
            Import Backup
          </Button>
        </Stack>
      </Box>

      <Box sx={(theme) => ({ p: 2.5, borderRadius: '24px', bgcolor: theme.md3.surfaceContainer })}>
        <Typography sx={{ fontWeight: 700, mb: 0.75 }} variant="subtitle2" color="error">
          Factory Reset
        </Typography>
        <Typography sx={{ display: 'block', mb: 2 }} variant="body2" color="text.secondary">
          Restores appearance, clock, wallpaper, and timer preferences to defaults ({DEFAULT_SETTINGS.theme}). Your bookmarks and notes remain intact.
        </Typography>
        <Button
          variant="contained"
          color="error"
          startIcon={<RestartAltRoundedIcon />}
          onClick={() =>
            openPrompt({
              title: 'Reset All Settings',
              message: 'Reset all appearance, clock, wallpaper, and timer preferences back to factory defaults?',
              defaultValue: '',
              isConfirm: true,
              isDanger: true,
              onConfirm: () => {
                resetAllSettings();
              }
            })
          }
        >
          Reset Preferences to Defaults
        </Button>
      </Box>
    </Stack>
  );
};
