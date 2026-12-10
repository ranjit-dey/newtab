import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import {
  DEFAULT_SETTINGS,
  WALLPAPER_PRESETS,
  type AppSettings,
  type BookmarkLink,
  type TrashEntry,
  type WeatherData,
  type WorkspacePage
} from '../types/app';
import { createAppTheme } from '../theme/createAppTheme';
import { StorageService } from '../services/storage';
import { detectAndFetchWeather } from '../services/weather';
import { extractAccentFromImage } from '../services/colorExtractor';
import { useWorkspaceState } from './useWorkspaceState';

export type NexusTabKey = 'pulse' | 'focus' | 'todos' | 'notes' | 'sounds' | 'feed' | 'bookmarks';

export interface PromptModalState {
  open: boolean;
  title: string;
  message: string;
  defaultValue: string;
  isConfirm?: boolean;
  isDanger?: boolean;
  onConfirm: (val: string) => void;
}

interface AppContextValue {
  loaded: boolean;
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => Promise<boolean>;
  resetAllSettings: () => Promise<void>;
  resolvedMode: 'dark' | 'light';
  pages: WorkspacePage[];
  quickDockLinks: BookmarkLink[];
  addQuickDockLink: (title: string, rawUrl: string) => void;
  removeQuickDockLink: (id: string) => void;
  reorderQuickDockLinks: (fromId: string, toId: string) => void;
  extractWallpaperMonet: (urlOverride?: string) => Promise<void>;
  activePageId: string;
  setActivePageId: (id: string) => void;
  addPage: (name: string) => void;
  renamePage: (id: string, name: string) => void;
  deletePage: (id: string) => void;
  addBoard: (title: string) => void;
  renameBoard: (boardId: string, title: string) => void;
  deleteBoard: (boardId: string) => void;
  addBookmark: (boardId: string | null, title: string, rawUrl: string) => void;
  removeBookmark: (boardId: string, linkId: string) => void;
  moveBookmark: (linkId: string, fromBoardId: string, toBoardId: string, beforeLinkId: string | null) => void;
  trash: TrashEntry[];
  restoreTrash: (index: number) => void;
  emptyTrash: () => void;
  privacyBlur: boolean;
  togglePrivacyBlur: () => void;
  compactMode: boolean;
  toggleCompactMode: () => void;
  weather: WeatherData | null;
  refreshWeather: () => Promise<void>;
  deckOpen: boolean;
  setDeckOpen: (open: boolean) => void;
  activeNexusTab: NexusTabKey;
  setActiveNexusTab: (tab: NexusTabKey) => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  settingsTab: number;
  openSettingsTab: (tabIdx: number) => void;
  paletteOpen: boolean;
  setPaletteOpen: (open: boolean) => void;
  cityPickerOpen: boolean;
  setCityPickerOpen: (open: boolean) => void;
  addLinkModal: { open: boolean; boardId: string | null };
  openAddLinkModal: (boardId?: string | null) => void;
  closeAddLinkModal: () => void;
  promptModal: PromptModalState;
  openPrompt: (opts: Omit<PromptModalState, 'open'>) => void;
  closePrompt: () => void;
  onboardingOpen: boolean;
  setOnboardingOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const workspace = useWorkspaceState();
  const [loaded, setLoaded] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [systemDark, setSystemDark] = useState(() =>
    typeof window.matchMedia === 'function' ? !window.matchMedia('(prefers-color-scheme: light)').matches : true
  );
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [deckOpen, setDeckOpenState] = useState(true);
  const [activeNexusTab, setActiveNexusTabState] = useState<NexusTabKey>('pulse');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [cityPickerOpen, setCityPickerOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [addLinkModal, setAddLinkModal] = useState<{ open: boolean; boardId: string | null }>({ open: false, boardId: null });
  const [promptModal, setPromptModal] = useState<PromptModalState>({
    open: false,
    title: '',
    message: '',
    defaultValue: '',
    onConfirm: () => {}
  });

  useEffect(() => {
    if (typeof chrome === 'undefined' || !chrome.storage?.onChanged) return;
    const listener = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      if (area !== 'local' || !changes.pulse_open_requested?.newValue) return;
      const ts = Number(changes.pulse_open_requested.newValue || 0);
      if (ts > 0 && Date.now() - ts < 10000) {
        setActiveNexusTabState('pulse');
        setDeckOpenState(true);
        chrome.storage.local.remove('pulse_open_requested').catch(() => {});
      }
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(!e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    (async () => {
      const saved = await StorageService.get<{
        settings?: Partial<AppSettings>;
        workspace_pages?: WorkspacePage[];
        workspace_active_page?: string;
        workspace_trash?: TrashEntry[];
        workspace_privacy_blur?: boolean;
        workspace_compact_mode?: boolean;
        quick_dock_links?: BookmarkLink[];
        shortcuts?: BookmarkLink[];
        cachedWeather?: WeatherData;
      }>([
        'settings',
        'workspace_pages',
        'workspace_active_page',
        'workspace_trash',
        'workspace_privacy_blur',
        'workspace_compact_mode',
        'quick_dock_links',
        'shortcuts',
        'cachedWeather'
      ]);

      const rawSaved = saved.settings || {};
      const mergedSettings: AppSettings = { ...DEFAULT_SETTINGS, ...rawSaved };
      if (!rawSaved.uiSchemaVersion || rawSaved.uiSchemaVersion < 4) {
        mergedSettings.uiSchemaVersion = 4;
        mergedSettings.enableUiBlur = false;
        if (!rawSaved.theme || rawSaved.theme === 'aurora' || rawSaved.theme === 'md3_bloom') {
          mergedSettings.theme = 'md3_dynamic';
          mergedSettings.bgBrightness = 100;
        }
        await StorageService.set({ settings: mergedSettings });
      }
      if (mergedSettings.autoRotateWallpaper && mergedSettings.bgType === 'wallpaper') {
        const todayStr = new Date().toISOString().slice(0, 10);
        if (mergedSettings.lastWallpaperRotateDate !== todayStr) {
          const keys = Object.keys(WALLPAPER_PRESETS);
          mergedSettings.theme = keys[Math.floor(Math.random() * keys.length)];
          mergedSettings.lastWallpaperRotateDate = todayStr;
          await StorageService.set({ settings: mergedSettings });
        }
      }
      setSettings(mergedSettings);
      await workspace.hydrateWorkspace(saved);
      if (saved.cachedWeather) setWeather(saved.cachedWeather);

      try {
        setDeckOpenState(localStorage.getItem('aura_deck_collapsed') !== 'true');
        const savedTab = localStorage.getItem('aura_active_widget') as NexusTabKey | null;
        if (savedTab && ['pulse', 'focus', 'todos', 'notes', 'sounds', 'feed', 'bookmarks'].includes(savedTab)) {
          setActiveNexusTabState(savedTab);
        }
      } catch {
        // ignore
      }

      if (typeof chrome !== 'undefined' && chrome.storage?.local) {
        const reqData = await chrome.storage.local.get('pulse_open_requested');
        const ts = Number(reqData?.pulse_open_requested || 0);
        if (ts > 0 && Date.now() - ts < 5000) {
          setActiveNexusTabState('pulse');
          setDeckOpenState(true);
          chrome.storage.local.remove('pulse_open_requested').catch(() => {});
        }
      }

      setLoaded(true);
      if (!mergedSettings.onboardingCompleted) {
        setOnboardingOpen(true);
      }
      const w = await detectAndFetchWeather(mergedSettings.weatherUnit);
      if (w) setWeather(w);
    })();
  }, []);

  const refreshWeather = useCallback(async () => {
    const w = await detectAndFetchWeather(settings.weatherUnit);
    if (w) setWeather(w);
  }, [settings.weatherUnit]);

  const updateSettings = useCallback(async (patch: Partial<AppSettings>): Promise<boolean> => {
    let nextSettings!: AppSettings;
    setSettings((prev) => {
      nextSettings = { ...prev, ...patch };
      return nextSettings;
    });
    const ok = await StorageService.set({ settings: nextSettings });
    if (patch.weatherUnit) {
      const w = await detectAndFetchWeather(patch.weatherUnit);
      if (w) setWeather(w);
    }
    if ((patch.theme || patch.customBgUrl) && nextSettings.md3Palette === 'monet') {
      const targetUrl =
        nextSettings.theme === 'custom' && nextSettings.customBgUrl
          ? nextSettings.customBgUrl
          : WALLPAPER_PRESETS[nextSettings.theme]?.url || '';
      const hex = await extractAccentFromImage(targetUrl);
      if (hex) {
        setSettings((prev) => {
          const updated = { ...prev, monetSeedHex: hex };
          StorageService.set({ settings: updated });
          return updated;
        });
      }
    }
    return ok;
  }, []);

  const extractWallpaperMonet = useCallback(async (urlOverride?: string) => {
    const targetUrl =
      urlOverride ||
      (settings.theme === 'custom' && settings.customBgUrl
        ? settings.customBgUrl
        : WALLPAPER_PRESETS[settings.theme]?.url || '');
    const hex = await extractAccentFromImage(targetUrl);
    if (hex) {
      await updateSettings({ monetSeedHex: hex, md3Palette: 'monet' });
    } else {
      await updateSettings({ md3Palette: 'monet' });
    }
  }, [settings.customBgUrl, settings.theme, updateSettings]);

  const resetAllSettings = useCallback(async () => {
    setSettings(DEFAULT_SETTINGS);
    await StorageService.set({ settings: DEFAULT_SETTINGS });
    window.location.reload();
  }, []);

  const setDeckOpen = useCallback((open: boolean) => {
    setDeckOpenState(open);
    try { localStorage.setItem('aura_deck_collapsed', open ? 'false' : 'true'); } catch { /* ignore */ }
  }, []);

  const setActiveNexusTab = useCallback((tab: NexusTabKey) => {
    setActiveNexusTabState(tab);
    setDeckOpenState(true);
    try {
      localStorage.setItem('aura_active_widget', tab);
      localStorage.setItem('aura_deck_collapsed', 'false');
    } catch { /* ignore */ }
  }, []);

  const openSettingsTab = useCallback((tabIdx: number) => {
    setSettingsTab(tabIdx);
    setSettingsOpen(true);
  }, []);

  const openAddLinkModal = useCallback((boardId: string | null = null) => {
    setAddLinkModal({ open: true, boardId });
  }, []);

  const closeAddLinkModal = useCallback(() => {
    setAddLinkModal({ open: false, boardId: null });
  }, []);

  const openPrompt = useCallback((opts: Omit<PromptModalState, 'open'>) => {
    setPromptModal({ ...opts, open: true });
  }, []);

  const closePrompt = useCallback(() => {
    setPromptModal((prev) => ({ ...prev, open: false }));
  }, []);

  const resolvedMode: 'dark' | 'light' =
    settings.themeMode === 'light' || (settings.themeMode === 'system' && !systemDark) ? 'light' : 'dark';

  const muiTheme = useMemo(
    () => createAppTheme(settings.md3Palette, resolvedMode, settings.enableUiBlur, settings.monetSeedHex),
    [settings.md3Palette, resolvedMode, settings.enableUiBlur, settings.monetSeedHex]
  );

  return (
    <AppContext.Provider
      value={{
        loaded,
        settings,
        updateSettings,
        extractWallpaperMonet,
        resetAllSettings,
        resolvedMode,
        ...workspace,
        weather,
        refreshWeather,
        deckOpen,
        setDeckOpen,
        activeNexusTab,
        setActiveNexusTab,
        settingsOpen,
        setSettingsOpen,
        settingsTab,
        openSettingsTab,
        paletteOpen,
        setPaletteOpen,
        cityPickerOpen,
        setCityPickerOpen,
        addLinkModal,
        openAddLinkModal,
        closeAddLinkModal,
        promptModal,
        openPrompt,
        closePrompt,
        onboardingOpen,
        setOnboardingOpen
      }}
    >
      <ThemeProvider theme={muiTheme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
