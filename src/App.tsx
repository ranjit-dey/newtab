import React, { useEffect, useState } from 'react';
import { Box, Container } from '@mui/material';
import { useApp } from './context/AppContext';
import { NotificationToastHost, useNotify } from './context/NotificationContext';
import { WALLPAPER_PRESETS } from './types/app';
import { M3NavigationRail } from './components/M3NavigationRail';
import { TopBar } from './components/TopBar';
import { HeroStage } from './components/HeroStage';
import { WorldClockStrip } from './components/WorldClockStrip';
import { QuickShortcutsRow } from './components/QuickShortcutsRow';
import { WorkspaceBoards } from './components/WorkspaceBoards';
import { QuoteFooter } from './components/QuoteFooter';
import { NexusPanel } from './components/nexus/NexusPanel';
import { SettingsDialog } from './components/SettingsDialog';
import { CommandPaletteDialog } from './components/CommandPaletteDialog';
import { AddLinkDialog, CityPickerDialog, PromptConfirmDialog } from './components/Modals';
import { CustomContextMenu, type ContextMenuState } from './components/ContextMenu';
import { OnboardingTourDialog } from './components/OnboardingTourDialog';
import { hasExtensionRuntime, type PulseIncomingEvent } from './services/pulseBridge';
import { soundscapeEngine } from './services/soundscapes';

const FALLBACK_WALLPAPER = 'assets/wallpapers/md3-bloom.svg';

export const App: React.FC = () => {
  const { settings, quickDockLinks, deckOpen, activeNexusTab, setPaletteOpen, setActiveNexusTab } = useApp();
  const { notify } = useNotify();
  const [ctxMenu, setCtxMenu] = useState<ContextMenuState | null>(null);

  const targetBgRaw =
    settings.bgType === 'wallpaper'
      ? settings.theme === 'custom' && settings.customBgUrl
        ? settings.customBgUrl
        : WALLPAPER_PRESETS[settings.theme]?.url || FALLBACK_WALLPAPER
      : '';

  const [resolvedBgUrl, setResolvedBgUrl] = useState<string>(targetBgRaw || FALLBACK_WALLPAPER);

  useEffect(() => {
    if (settings.bgType !== 'wallpaper') return;
    if (!targetBgRaw) {
      setResolvedBgUrl(FALLBACK_WALLPAPER);
      return;
    }
    if (targetBgRaw === 'dynamic' || targetBgRaw.startsWith('linear-gradient') || targetBgRaw.startsWith('data:')) {
      setResolvedBgUrl(targetBgRaw);
      return;
    }
    let cancelled = false;
    const probe = new Image();
    probe.onload = () => {
      if (!cancelled) setResolvedBgUrl(targetBgRaw);
    };
    probe.onerror = () => {
      if (!cancelled) setResolvedBgUrl(FALLBACK_WALLPAPER);
    };
    probe.src = targetBgRaw;
    return () => {
      cancelled = true;
    };
  }, [settings.bgType, targetBgRaw]);

  // 20-20-20 Eye-Care Reminder
  useEffect(() => {
    if (!settings.enableEyeCare) return;
    const intervalMs = 20 * 60 * 1000;
    const id = window.setInterval(() => {
      notify({
        title: 'Eye-Care Rest (20-20-20)',
        message: 'Look at something 20 feet away for 20 seconds to relax eye strain.',
        type: 'info'
      });
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [settings.enableEyeCare, notify]);

  // Listen to background persistent Pulse alerts when Pulse pane isn't currently focused
  useEffect(() => {
    if (!settings.showLocalFriend || !hasExtensionRuntime()) return;
    let port: chrome.runtime.Port | null = null;
    try {
      port = chrome.runtime.connect({ name: 'pulse_port' });
      port.onMessage.addListener((packet) => {
        if (packet?.type !== 'PULSE_INCOMING' || !packet.event) return;
        if (deckOpen && activeNexusTab === 'pulse') return;
        const evt = packet.event as PulseIncomingEvent;
        soundscapeEngine.playChime(evt.kind === 'ping' ? 'haptic' : 'marimba');
        notify({
          title:
            evt.kind === 'ping'
              ? `Ping from ${evt.senderName}`
              : evt.fromOfflineReplay
                ? `Missed message from ${evt.senderName}`
                : `Message from ${evt.senderName}`,
          message: evt.text,
          type: 'pulse',
          actionLabel: 'Open',
          onAction: () => setActiveNexusTab('pulse')
        });
      });
    } catch {
      // ignore
    }
    return () => {
      try { port?.disconnect(); } catch { /* ignore */ }
    };
  }, [settings.showLocalFriend, deckOpen, activeNexusTab, notify, setActiveNexusTab]);

  // Global Keyboard Shortcuts (Cmd/Ctrl+K, T, N, Alt+1..9)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen(true);
        return;
      }

      if (e.altKey && !e.metaKey && !e.ctrlKey && /^[1-9]$/.test(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        const link = quickDockLinks[idx];
        if (link) {
          e.preventDefault();
          if (settings.openLinksNewTab) {
            window.open(link.url, '_blank', 'noopener,noreferrer');
          } else {
            window.location.href = link.url;
          }
          return;
        }
      }

      const activeEl = document.activeElement;
      const isEditing =
        activeEl &&
        (['INPUT', 'TEXTAREA', 'SELECT'].includes(activeEl.tagName) ||
          (activeEl as HTMLElement).isContentEditable);
      if (isEditing || e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();
      if (key === 't' && settings.showLocalFriend) {
        e.preventDefault();
        setActiveNexusTab('focus');
      } else if (key === 'n' && settings.showLocalFriend) {
        e.preventDefault();
        setActiveNexusTab('notes');
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [quickDockLinks, setActiveNexusTab, setPaletteOpen, settings.openLinksNewTab, settings.showLocalFriend]);

  const isDynamic = settings.bgType === 'wallpaper' && resolvedBgUrl === 'dynamic';
  const isGradient = settings.bgType === 'wallpaper' && resolvedBgUrl.startsWith('linear-gradient');

  const handleContextMenu = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('input, textarea, [contenteditable="true"]')) return;
    e.preventDefault();
    const anchor = target?.closest('[data-ctx]') as HTMLElement | null;
    const rawKind = anchor?.dataset.ctx;
    const kind: ContextMenuState['kind'] =
      rawKind === 'clock' || rawKind === 'board' || rawKind === 'board-link' || rawKind === 'quick-link'
        ? rawKind
        : 'canvas';
    setCtxMenu({
      mouseX: e.clientX,
      mouseY: e.clientY,
      kind,
      boardId: anchor?.dataset.boardId,
      linkId: anchor?.dataset.linkId
    });
  };

  return (
    <Box
      onContextMenu={handleContextMenu}
      sx={{
        minHeight: '100vh',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        overflowX: 'hidden'
      }}
    >
      {/* Reactive Background Layer */}
      <Box
        id="bg-layer"
        sx={(theme) => ({
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          backgroundColor: settings.bgType === 'solid' ? settings.customColor : theme.palette.background.default,
          backgroundImage:
            settings.bgType === 'solid'
              ? 'none'
              : isDynamic
                ? `radial-gradient(circle at 76% 24%, ${theme.palette.primary.main}44 0%, transparent 52%), radial-gradient(circle at 20% 78%, ${theme.md3.tertiaryContainer}88 0%, transparent 54%), radial-gradient(circle at 48% 50%, ${theme.md3.primaryContainer}55 0%, transparent 65%), linear-gradient(145deg, ${theme.palette.background.default} 0%, ${theme.md3.surfaceContainer} 100%)`
                : isGradient
                  ? resolvedBgUrl
                  : `url("${resolvedBgUrl}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          filter:
            settings.bgType === 'wallpaper'
              ? `blur(${settings.bgBlur}px) brightness(${settings.bgBrightness / 100})`
              : 'none',
          transform: settings.bgType === 'wallpaper' && settings.bgBlur > 0 ? 'scale(1.04)' : 'none',
          transition: 'filter 0.25s ease, background 0.3s ease'
        })}
      />

      {/* Material 3 Navigation Rail */}
      <M3NavigationRail />

      {/* Main Content Shell (stationary right reserve avoids layout shift on rail/panel toggle) */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
          pr: { xs: 0, md: '64px' }
        }}
      >
        <TopBar />

        <Container
          maxWidth={false}
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            px: { xs: 2, sm: 3, md: 4 },
            py: { xs: 2, md: 3 }
          }}
        >
          <Box
            sx={{
              width: '100%',
              maxWidth: 920,
              mx: 'auto',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2.75
            }}
          >
            <HeroStage />
            <WorldClockStrip />
            <QuickShortcutsRow />
            <WorkspaceBoards />
          </Box>

          <Box sx={{ display: { xs: 'block', md: 'none' }, mt: 3 }}>
            <NexusPanel />
          </Box>
        </Container>

        <Box sx={{ display: { xs: 'none', md: 'block' } }}>
          <NexusPanel />
        </Box>

        <QuoteFooter />
      </Box>

      {/* Modals & MD3-themed Toast Stack */}
      <NotificationToastHost />
      <SettingsDialog />
      <CommandPaletteDialog />
      <AddLinkDialog />
      <CityPickerDialog />
      <PromptConfirmDialog />
      <CustomContextMenu state={ctxMenu} onClose={() => setCtxMenu(null)} />
      <OnboardingTourDialog />
    </Box>
  );
};
