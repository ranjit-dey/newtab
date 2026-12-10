import { MD3_PALETTES, type Md3PaletteKey } from '../theme/tokens';
import { buildMonetPaletteFromHex } from './colorExtractor';
import type { AppSettings, ChatMessage, PeerInfo, PeerPresenceStatus } from '../types/app';
import type { WsConnectionState } from './pulseMesh';

export interface PulseIdentity {
  id: string;
  name: string;
  color: string;
  roomName: string;
  status: PeerPresenceStatus;
}

export interface PulseDockTheme {
  mode: 'dark' | 'light';
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  surface: string;
  surfaceHigh: string;
  textPrimary: string;
  textSecondary: string;
  outline: string;
}

export interface PulseIncomingEvent {
  id: string;
  kind: 'ping' | 'chat';
  senderId: string;
  senderName: string;
  senderColor: string;
  text: string;
  hasImage?: boolean;
  isDirect?: boolean;
  fromOfflineReplay?: boolean;
  time: number;
}

export interface PulseStateSnapshot {
  wsState: WsConnectionState;
  peers: PeerInfo[];
  messages: ChatMessage[];
  identity: PulseIdentity;
  unreadCount: number;
  showFloatingDock: boolean;
  showLocalFriend: boolean;
  dockTheme: PulseDockTheme;
}

export function resolveDockTheme(settings?: Partial<AppSettings>): PulseDockTheme {
  const mode: 'dark' | 'light' = settings?.themeMode === 'light' ? 'light' : 'dark';
  const key = (settings?.md3Palette || 'plum') as Md3PaletteKey;
  const palette =
    key === 'monet'
      ? buildMonetPaletteFromHex(settings?.monetSeedHex || '#7d4495')
      : MD3_PALETTES[key as Exclude<Md3PaletteKey, 'monet'>] || MD3_PALETTES.plum;
  const t = palette[mode];
  return {
    mode,
    primary: t.primary,
    onPrimary: t.onPrimary,
    primaryContainer: t.primaryContainer,
    onPrimaryContainer: t.onPrimaryContainer,
    secondaryContainer: t.secondaryContainer,
    onSecondaryContainer: t.onSecondaryContainer,
    surface: t.surfaceContainerLow,
    surfaceHigh: t.surfaceContainerHigh,
    textPrimary: t.textPrimary,
    textSecondary: t.textSecondary,
    outline: t.outlineVariant
  };
}

export function trimPersistableMessages(list: ChatMessage[]): ChatMessage[] {
  let imgCount = 0;
  return list
    .slice(-60)
    .reverse()
    .map((m) => {
      if (m.image) {
        imgCount++;
        if (imgCount > 10) return { ...m, image: null, text: m.text || '[Photo expired from local cache]' };
      }
      return m;
    })
    .reverse();
}

export function hasExtensionRuntime(): boolean {
  return typeof chrome !== 'undefined' && Boolean(chrome.runtime?.id && chrome.runtime?.sendMessage);
}
