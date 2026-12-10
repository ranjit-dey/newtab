import React, { useRef } from 'react';
import { Box, Button, Divider, Stack, Typography } from '@mui/material';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import UploadFileRoundedIcon from '@mui/icons-material/UploadFileRounded';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import { useApp } from '../../context/AppContext';
import { useNotify } from '../../context/NotificationContext';
import { DEFAULT_SETTINGS } from '../../types/app';
import { StorageService } from '../../services/storage';
import { ToggleSettingRow } from './SettingsShared';

const BACKUP_KEYS = [
  'settings',
  'workspace_pages',
  'workspace_active_page',
  'workspace_trash',
  'workspace_privacy_blur',
  'workspace_compact_mode',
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
    ['showWeather', 'Weather Chip', 'Live local forecast in top-left corner'],
    ['showClock', 'Hero Clock & Date', 'Main focal timepiece and date display'],
    ['showGreeting', 'Personalized Greeting', 'Time-of-day salutation with editable name'],
    ['showSearch', 'Search Omnibar', 'Web search, AI shortcuts, live math & unit converter'],
    ['showShortcuts', 'Workspace Pages & Boards', 'Drag-and-drop bookmark collections'],
    ['showQuotes', 'Daily Quote Footer', 'Curated wisdom quote at bottom of canvas'],
    ['showLocalFriend', 'Nexus Sidebar Dock', 'Pulse peers, Focus timer, Tasks, Notes & Sounds']
  ];

  return (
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
  );
};

export const DataBackupSection: React.FC = () => {
  const { resetAllSettings, openPrompt } = useApp();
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
      <Box sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
        <Typography sx={{ fontWeight: 700 }} variant="subtitle2" gutterBottom>
          Backup & Restore
        </Typography>
        <Typography sx={{ display: 'block', mb: 2 }} variant="caption" color="text.secondary">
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
            variant="outlined"
            startIcon={<UploadFileRoundedIcon />}
            onClick={() => backupFileInputRef.current?.click()}
          >
            Import Backup
          </Button>
        </Stack>
      </Box>

      <Divider />

      <Box sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'error.main' }}>
        <Typography sx={{ fontWeight: 700 }} variant="subtitle2" color="error" gutterBottom>
          Reset Settings
        </Typography>
        <Typography sx={{ display: 'block', mb: 2 }} variant="caption" color="text.secondary">
          Restores appearance, clock, wallpaper, and timer preferences to defaults (preset {DEFAULT_SETTINGS.theme}). Your bookmarks and notes remain intact.
        </Typography>
        <Button
          variant="outlined"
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
