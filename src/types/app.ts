import type { ClockStyle, Md3PaletteKey, ShortcutShape, ThemeMode } from '../theme/tokens';

export type SearchEngineKey =
  | 'google'
  | 'duckduckgo'
  | 'bing'
  | 'brave'
  | 'perplexity'
  | 'chatgpt'
  | 'claude'
  | 'youtube'
  | 'github'
  | 'reddit';

export type TimerChimeType = 'haptic' | 'marimba' | 'bell' | 'zen' | 'silent';

export interface AppSettings {
  uiSchemaVersion?: number;
  theme: string;
  themeMode: ThemeMode;
  md3Palette: Md3PaletteKey;
  enableUiBlur: boolean;
  shortcutShape: ShortcutShape;
  autoRotateWallpaper: boolean;
  lastWallpaperRotateDate: string;
  customBgUrl: string;
  customColor: string;
  bgType: 'wallpaper' | 'solid';
  bgBlur: number;
  bgBrightness: number;
  userName: string;
  clockStyle: ClockStyle;
  clockExpressive: boolean;
  clockColor: string;
  timeFormat: '12' | '24';
  showSeconds: boolean;
  searchEngine: SearchEngineKey;
  openLinksNewTab: boolean;
  weatherUnit: 'c' | 'f';
  timerFocusMins: number;
  timerShortBreakMins: number;
  timerLongBreakMins: number;
  timerSound: TimerChimeType;
  timerAutoStart: boolean;
  showWeather: boolean;
  showClock: boolean;
  showGreeting: boolean;
  showSearch: boolean;
  showQuickDock: boolean;
  showShortcutNames: boolean;
  showShortcutIndexes: boolean;
  showPagesBar: boolean;
  showShortcuts: boolean;
  showWorldClock: boolean;
  showNewsFeed: boolean;
  showSidebar: boolean;
  showQuotes: boolean;
  showLocalFriend: boolean;
  showFloatingDock: boolean;
  onboardingCompleted: boolean;
  enableEyeCare: boolean;
  monetSeedHex: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  uiSchemaVersion: 4,
  theme: 'md3_dynamic',
  themeMode: 'dark',
  md3Palette: 'plum',
  enableUiBlur: false,
  shortcutShape: 'squircle',
  autoRotateWallpaper: false,
  lastWallpaperRotateDate: '',
  customBgUrl: '',
  customColor: '#1e1820',
  bgType: 'wallpaper',
  bgBlur: 0,
  bgBrightness: 100,
  userName: 'Ranjit',
  clockStyle: 'minimal',
  clockExpressive: false,
  clockColor: '',
  timeFormat: '12',
  showSeconds: false,
  searchEngine: 'google',
  openLinksNewTab: true,
  weatherUnit: 'c',
  timerFocusMins: 25,
  timerShortBreakMins: 5,
  timerLongBreakMins: 15,
  timerSound: 'haptic',
  timerAutoStart: false,
  showWeather: true,
  showClock: true,
  showGreeting: true,
  showSearch: true,
  showQuickDock: true,
  showShortcutNames: true,
  showShortcutIndexes: false,
  showPagesBar: true,
  showShortcuts: true,
  showWorldClock: true,
  showNewsFeed: true,
  showSidebar: true,
  showQuotes: true,
  showLocalFriend: true,
  showFloatingDock: true,
  onboardingCompleted: false,
  enableEyeCare: true,
  monetSeedHex: '#7d4495'
};

export const SEARCH_ENGINES: Record<SearchEngineKey, { name: string; url: string; domain: string }> = {
  google: { name: 'Google', url: 'https://www.google.com/search?q=', domain: 'google.com' },
  duckduckgo: { name: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=', domain: 'duckduckgo.com' },
  bing: { name: 'Bing', url: 'https://www.bing.com/search?q=', domain: 'bing.com' },
  brave: { name: 'Brave', url: 'https://search.brave.com/search?q=', domain: 'search.brave.com' },
  perplexity: { name: 'Perplexity AI', url: 'https://www.perplexity.ai/search?q=', domain: 'perplexity.ai' },
  chatgpt: { name: 'ChatGPT AI', url: 'https://chatgpt.com/?q=', domain: 'chatgpt.com' },
  claude: { name: 'Claude AI', url: 'https://claude.ai/new?q=', domain: 'claude.ai' },
  youtube: { name: 'YouTube', url: 'https://www.youtube.com/results?search_query=', domain: 'youtube.com' },
  github: { name: 'GitHub', url: 'https://github.com/search?q=', domain: 'github.com' },
  reddit: { name: 'Reddit', url: 'https://www.reddit.com/search/?q=', domain: 'reddit.com' }
};

export interface WallpaperPreset {
  name: string;
  category: string;
  url: string;
}

export const WALLPAPER_PRESETS: Record<string, WallpaperPreset> = {
  md3_dynamic: { name: 'Material You Live', category: 'material', url: 'dynamic' },
  md3_bloom: { name: 'Pixel Plum Bloom', category: 'material', url: 'assets/wallpapers/md3-bloom.svg' },
  md3_meadow: { name: 'Botanical Sage', category: 'material', url: 'assets/wallpapers/md3-meadow.svg' },
  md3_cobalt: { name: 'Pixel Cobalt', category: 'material', url: 'assets/wallpapers/md3-cobalt.svg' },
  md3_terracotta: { name: 'Desert Terracotta', category: 'material', url: 'assets/wallpapers/md3-terracotta.svg' },
  md3_lilac: { name: 'Lilac Silk Fold', category: 'material', url: 'assets/wallpapers/md3-lilac.svg' },
  md3_porcelain: { name: 'Daylight Sky', category: 'material', url: 'assets/wallpapers/md3-porcelain.svg' },
  md3_emerald: { name: 'Emerald Prism', category: 'material', url: 'assets/wallpapers/md3-emerald.svg' },
  md3_rose: { name: 'Rose Quartz Aura', category: 'material', url: 'assets/wallpapers/md3-rose.svg' },
  md3_obsidian: { name: 'Obsidian Rings', category: 'material', url: 'assets/wallpapers/md3-obsidian.svg' },
  md3_citrus: { name: 'Citrus Coral Wave', category: 'material', url: 'assets/wallpapers/md3-citrus.svg' },
  aurora: { name: 'Cosmic Aurora', category: 'nature', url: 'assets/wallpapers/aurora.jpg' },
  sunset: { name: 'Serene Sunset', category: 'nature', url: 'assets/wallpapers/sunset.jpg' },
  glass: { name: 'Crystal Waves', category: 'abstract', url: 'assets/wallpapers/glass.jpg' },
  mountain_mist: { name: 'Alpine Peaks', category: 'nature', url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=3840&q=85' },
  redwood_forest: { name: 'Misty Redwoods', category: 'nature', url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=3840&q=85' },
  desert_dunes: { name: 'Sahara Twilight', category: 'nature', url: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=3840&q=85' },
  lake_reflection: { name: 'Glacial Reflection', category: 'nature', url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=3840&q=85' },
  fuji_dusk: { name: 'Mount Fuji Dusk', category: 'nature', url: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=3840&q=85' },
  space_deep: { name: 'Deep Nebula', category: 'space', url: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=3840&q=85' },
  earth_orbit: { name: 'Earth Atmosphere', category: 'space', url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=3840&q=85' },
  starry_ridge: { name: 'Milky Way Ridge', category: 'space', url: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=3840&q=85' },
  tokyo_rain: { name: 'Shinjuku Rain', category: 'urban', url: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=3840&q=85' },
  neon_street: { name: 'Neon Backstreet', category: 'urban', url: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=3840&q=85' },
  zen_pavilion: { name: 'Kyoto Pavilion', category: 'minimal', url: 'https://images.unsplash.com/photo-1493780474015-ba834fd0ce2f?auto=format&fit=crop&w=3840&q=85' },
  nordic_cabin: { name: 'Nordic Solitude', category: 'minimal', url: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=3840&q=85' },
  velvet_gradient: { name: 'Velvet Gradient', category: 'abstract', url: 'linear-gradient(135deg, #1b1117 0%, #2d1e27 50%, #471957 100%)' }
};

export const SOLID_COLOR_PRESETS = [
  { name: 'Material Plum', hex: '#24171f' },
  { name: 'Oceanic Slate', hex: '#121b2d' },
  { name: 'Forest Sage', hex: '#16231c' },
  { name: 'Warm Espresso', hex: '#231914' },
  { name: 'Charcoal Dark', hex: '#181a1f' },
  { name: 'OLED Black', hex: '#000000' },
  { name: 'Light Pearl', hex: '#f4edf2' }
];

export interface BookmarkLink {
  id: string;
  title: string;
  url: string;
}

export interface VisualBoard {
  id: string;
  title: string;
  links: BookmarkLink[];
}

export interface WorkspacePage {
  id: string;
  name: string;
  boards: VisualBoard[];
}

export interface TrashEntry {
  kind: 'link' | 'board';
  item: BookmarkLink | VisualBoard;
  pageId: string;
  boardId?: string;
  boardTitle?: string;
  deletedAt: number;
}

export interface TodoItem {
  id: string;
  text: string;
  done: boolean;
  priority: 'high' | 'medium' | 'low';
  isToday: boolean;
}

export interface HabitItem {
  id: string;
  title: string;
  completedToday: boolean;
  streak: number;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
}

export interface HourlyWeatherPoint {
  time: string;
  temp: number;
  code: number;
}

export interface DailyWeatherPoint {
  date: string;
  code: number;
  max: number;
  min: number;
  precipChance?: number;
  uvMax?: number;
}

export interface WeatherData {
  city: string;
  temp: number | string;
  feelsLike: number | string;
  code: number;
  humidity: number;
  wind: number;
  unit: string;
  uvIndex?: number;
  sunrise?: string;
  sunset?: string;
  hourly?: HourlyWeatherPoint[];
  daily?: DailyWeatherPoint[];
  timestamp?: number;
}

export interface WorldClockZone {
  id: string;
  label: string;
  timeZone: string;
}

export interface FeedArticle {
  id: string;
  title: string;
  url: string;
  source: string;
  meta?: string;
}

export type PeerPresenceStatus = 'online' | 'focus' | 'break' | 'away';

export interface PeerInfo {
  id: string;
  name: string;
  avatarColor: string;
  status: PeerPresenceStatus;
  statusMsg: string;
  lastSeen: number;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderColor: string;
  targetPeerId?: string | null;
  targetPeerName?: string | null;
  text: string;
  image?: string | null;
  time: number;
  isDirect?: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'pulse';
  time: number;
  read: boolean;
}
