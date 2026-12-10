import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Chip,
  Dialog,
  Grow,
  IconButton,
  InputBase,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import TimerRoundedIcon from '@mui/icons-material/TimerRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import EditNoteRoundedIcon from '@mui/icons-material/EditNoteRounded';
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded';
import MusicNoteRoundedIcon from '@mui/icons-material/MusicNoteRounded';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import ViewAgendaRoundedIcon from '@mui/icons-material/ViewAgendaRounded';
import AddLinkRoundedIcon from '@mui/icons-material/AddLinkRounded';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import LayersRoundedIcon from '@mui/icons-material/LayersRounded';
import LinkRoundedIcon from '@mui/icons-material/LinkRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import RssFeedRoundedIcon from '@mui/icons-material/RssFeedRounded';
import TabRoundedIcon from '@mui/icons-material/TabRounded';
import BookmarkBorderRoundedIcon from '@mui/icons-material/BookmarkBorderRounded';
import RestoreRoundedIcon from '@mui/icons-material/RestoreRounded';
import { useApp } from '../context/AppContext';
import { useNotify } from '../context/NotificationContext';
import { SEARCH_ENGINES } from '../types/app';
import { soundscapeEngine, type SoundTrackType } from '../services/soundscapes';
import {
  focusOrOpenBrowserResult,
  getOpenChromeTabs,
  getRecentlyClosedTabs,
  searchChromeBookmarks
} from '../services/chromeBrowserData';

interface PaletteActionItem {
  id: string;
  label: string;
  category: string;
  icon: React.ReactNode;
  run: () => void;
}

export const CommandPaletteDialog: React.FC = () => {
  const {
    paletteOpen,
    setPaletteOpen,
    settings,
    updateSettings,
    resolvedMode,
    pages,
    setActivePageId,
    setActiveNexusTab,
    openSettingsTab,
    openAddLinkModal,
    setCityPickerOpen,
    togglePrivacyBlur,
    toggleCompactMode
  } = useApp();
  const { notify } = useNotify();

  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [browserItems, setBrowserItems] = useState<PaletteActionItem[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!paletteOpen) return;
    let cancelled = false;
    Promise.all([
      getOpenChromeTabs(query, 5),
      query.trim() ? searchChromeBookmarks(query, 4) : Promise.resolve([]),
      getRecentlyClosedTabs(query, 3)
    ]).then(([tabs, bms, closed]) => {
      if (cancelled) return;
      const mapped: PaletteActionItem[] = [...tabs, ...bms, ...closed].map((item) => ({
        id: item.id,
        label: item.title,
        category: item.source === 'tab' ? 'Open Tab' : item.source === 'closed' ? 'Closed Tab' : 'Bookmark',
        icon:
          item.source === 'tab' ? (
            <TabRoundedIcon fontSize="small" color="primary" />
          ) : item.source === 'closed' ? (
            <RestoreRoundedIcon fontSize="small" />
          ) : (
            <BookmarkBorderRoundedIcon fontSize="small" />
          ),
        run: () => {
          setPaletteOpen(false);
          focusOrOpenBrowserResult(item);
        }
      }));
      setBrowserItems(mapped);
    });
    return () => {
      cancelled = true;
    };
  }, [paletteOpen, query, setPaletteOpen]);

  useEffect(() => {
    if (paletteOpen) {
      setQuery('');
      setSelectedIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [paletteOpen]);

  const actions = useMemo<PaletteActionItem[]>(() => {
    const closeAnd = (fn: () => void) => () => {
      setPaletteOpen(false);
      fn();
    };

    const base: PaletteActionItem[] = [
      {
        id: 'add-link',
        label: 'Add Quick Shortcut Link',
        category: 'Workspace',
        icon: <AddLinkRoundedIcon fontSize="small" />,
        run: closeAnd(() => openAddLinkModal())
      },
      {
        id: 'toggle-privacy',
        label: 'Toggle Privacy Mask Blur',
        category: 'Workspace',
        icon: <VisibilityOffRoundedIcon fontSize="small" />,
        run: closeAnd(togglePrivacyBlur)
      },
      {
        id: 'toggle-compact',
        label: 'Toggle Compact Board Density',
        category: 'Workspace',
        icon: <ViewAgendaRoundedIcon fontSize="small" />,
        run: closeAnd(toggleCompactMode)
      },
      {
        id: 'toggle-theme-mode',
        label: `Switch to ${resolvedMode === 'dark' ? 'Light' : 'Dark'} Mode`,
        category: 'Appearance',
        icon: <DarkModeRoundedIcon fontSize="small" />,
        run: closeAnd(() => updateSettings({ themeMode: resolvedMode === 'dark' ? 'light' : 'dark' }))
      },
      {
        id: 'open-settings',
        label: 'Open Workspace Settings',
        category: 'Settings',
        icon: <SettingsRoundedIcon fontSize="small" />,
        run: closeAnd(() => openSettingsTab(0))
      },
      {
        id: 'city-picker',
        label: 'Change Weather Location',
        category: 'Weather',
        icon: <LocationOnRoundedIcon fontSize="small" />,
        run: closeAnd(() => setCityPickerOpen(true))
      },
      {
        id: 'nexus-pulse',
        label: 'Open Pulse (Local Peers & Chat)',
        category: 'Sidebar',
        icon: <PeopleAltRoundedIcon fontSize="small" />,
        run: closeAnd(() => setActiveNexusTab('pulse'))
      },
      {
        id: 'nexus-focus',
        label: 'Open Focus Timer',
        category: 'Sidebar',
        icon: <TimerRoundedIcon fontSize="small" />,
        run: closeAnd(() => setActiveNexusTab('focus'))
      },
      {
        id: 'nexus-todos',
        label: 'Open Tasks & Habits',
        category: 'Sidebar',
        icon: <CheckCircleOutlineRoundedIcon fontSize="small" />,
        run: closeAnd(() => setActiveNexusTab('todos'))
      },
      {
        id: 'nexus-notes',
        label: 'Open Quick Notes',
        category: 'Sidebar',
        icon: <EditNoteRoundedIcon fontSize="small" />,
        run: closeAnd(() => setActiveNexusTab('notes'))
      },
      {
        id: 'nexus-sounds',
        label: 'Open Ambient Soundscapes',
        category: 'Sidebar',
        icon: <MusicNoteRoundedIcon fontSize="small" />,
        run: closeAnd(() => setActiveNexusTab('sounds'))
      },
      {
        id: 'nexus-feed',
        label: 'Open Tech & RSS Digest',
        category: 'Sidebar',
        icon: <RssFeedRoundedIcon fontSize="small" />,
        run: closeAnd(() => setActiveNexusTab('feed'))
      },
      {
        id: 'nexus-bookmarks',
        label: 'Open Saved Bookmarks',
        category: 'Sidebar',
        icon: <BookmarkBorderRoundedIcon fontSize="small" />,
        run: closeAnd(() => setActiveNexusTab('bookmarks'))
      }
    ];

    const sounds: { track: SoundTrackType; label: string }[] = [
      { track: 'rain', label: 'Play Ambient: Gentle Rain' },
      { track: 'waves', label: 'Play Ambient: Ocean Waves' },
      { track: 'campfire', label: 'Play Ambient: Campfire' },
      { track: 'noise', label: 'Play Ambient: Deep Focus Brown Noise' }
    ];
    sounds.forEach((s) => {
      base.push({
        id: `sound-${s.track}`,
        label: s.label,
        category: 'Audio',
        icon: <MusicNoteRoundedIcon fontSize="small" />,
        run: closeAnd(() => {
          soundscapeEngine.play(s.track);
          notify({ title: 'Soundscape Active', message: s.label.replace('Play Ambient: ', ''), type: 'info' });
        })
      });
    });

    base.push({
      id: 'sound-stop',
      label: 'Mute / Stop Ambient Sound',
      category: 'Audio',
      icon: <MusicNoteRoundedIcon fontSize="small" />,
      run: closeAnd(() => {
        soundscapeEngine.stop();
        notify({ title: 'Audio Stopped', message: 'Ambient soundscape paused.', type: 'info' });
      })
    });

    pages.forEach((page) => {
      base.push({
        id: `page-${page.id}`,
        label: `Switch Page: ${page.name}`,
        category: 'Pages',
        icon: <LayersRoundedIcon fontSize="small" />,
        run: closeAnd(() => setActivePageId(page.id))
      });
      page.boards.forEach((board) => {
        board.links.forEach((link) => {
          base.push({
            id: `link-${link.id}`,
            label: `${link.title} (${board.title})`,
            category: 'Bookmarks',
            icon: <LinkRoundedIcon fontSize="small" />,
            run: closeAnd(() => {
              if (settings.openLinksNewTab) {
                window.open(link.url, '_blank', 'noopener,noreferrer');
              } else {
                window.location.href = link.url;
              }
            })
          });
        });
      });
    });

    return base;
  }, [
    notify,
    openAddLinkModal,
    openSettingsTab,
    pages,
    resolvedMode,
    setActiveNexusTab,
    setActivePageId,
    setCityPickerOpen,
    setPaletteOpen,
    settings.openLinksNewTab,
    toggleCompactMode,
    togglePrivacyBlur,
    updateSettings
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedActions = q
      ? actions.filter(
          (a) => a.label.toLowerCase().includes(q) || a.category.toLowerCase().includes(q)
        )
      : actions.slice(0, 10);

    const list = [...matchedActions, ...browserItems];

    if (q) {
      const engine = SEARCH_ENGINES[settings.searchEngine] || SEARCH_ENGINES.google;
      list.push({
        id: 'web-search',
        label: `Search ${engine.name} for "${query.trim()}"`,
        category: 'Web',
        icon: <SearchRoundedIcon fontSize="small" />,
        run: () => {
          setPaletteOpen(false);
          window.location.href = engine.url + encodeURIComponent(query.trim());
        }
      });
    }
    return list.slice(0, 16);
  }, [actions, browserItems, query, setPaletteOpen, settings.searchEngine]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  return (
    <Dialog
      open={paletteOpen}
      onClose={() => setPaletteOpen(false)}
      maxWidth="sm"
      fullWidth
      slots={{ transition: Grow }}
      slotProps={{
        paper: {
          sx: (theme) => ({
            borderRadius: '28px',
            overflow: 'hidden',
            mt: '8vh',
            verticalAlign: 'top',
            bgcolor: theme.md3.surfaceContainer,
            backdropFilter: theme.md3.blurEnabled ? 'blur(34px) saturate(160%)' : 'none',
            WebkitBackdropFilter: theme.md3.blurEnabled ? 'blur(34px) saturate(160%)' : 'none',
            border: theme.md3.blurEnabled ? `1px solid ${theme.md3.outlineVariant}` : 'none',
            p: 1.5
          })
        }
      }}
    >
      {/* M3 SearchBar Header inside SearchView */}
      <Box
        sx={(theme) => ({
          display: 'flex',
          alignItems: 'center',
          height: 54,
          px: 2,
          gap: 1.5,
          borderRadius: '999px',
          bgcolor: theme.md3.surfaceContainerHigh
        })}
      >
        <SearchRoundedIcon color="primary" fontSize="small" />
        <InputBase
          inputRef={inputRef}
          fullWidth
          placeholder="Search commands, pages, bookmarks, or actions..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' && filtered.length > 0) {
              e.preventDefault();
              setSelectedIdx((i) => (i + 1) % filtered.length);
            } else if (e.key === 'ArrowUp' && filtered.length > 0) {
              e.preventDefault();
              setSelectedIdx((i) => (i - 1 + filtered.length) % filtered.length);
            } else if (e.key === 'Enter' && filtered[selectedIdx]) {
              e.preventDefault();
              filtered[selectedIdx].run();
            }
          }}
          sx={{ fontSize: '0.95rem' }}
        />
        <IconButton
          size="small"
          onClick={() => (query ? setQuery('') : setPaletteOpen(false))}
          sx={(theme) => ({ bgcolor: theme.md3.surfaceContainerHighest })}
        >
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* M3 SearchView Results List */}
      <List sx={{ maxHeight: 370, overflowY: 'auto', pt: 1.25, px: 0.25, pb: 0.25 }}>
        {filtered.length === 0 ? (
          <Box sx={{ py: 4, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              No matching commands found.
            </Typography>
          </Box>
        ) : (
          filtered.map((item, idx) => {
            const selected = idx === selectedIdx;
            return (
              <ListItemButton
                key={item.id}
                selected={selected}
                onClick={item.run}
                onMouseEnter={() => setSelectedIdx(idx)}
                sx={(theme) => ({
                  borderRadius: '999px',
                  py: 1,
                  px: 2,
                  mb: 0.5,
                  color: selected ? theme.md3.onSecondaryContainer : 'text.primary',
                  bgcolor: selected ? `${theme.md3.secondaryContainer} !important` : 'transparent',
                  '&:hover': {
                    bgcolor: selected
                      ? `${theme.md3.secondaryContainer} !important`
                      : theme.md3.surfaceContainerHigh
                  }
                })}
              >
                <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>{item.icon}</ListItemIcon>
                <ListItemText
                  primary={item.label}
                  slotProps={{
                    primary: {
                      sx: { fontSize: '0.88rem', fontWeight: selected ? 700 : 500 }
                    }
                  }}
                />
                <Chip
                  label={item.category}
                  size="small"
                  sx={(theme) => ({
                    height: 22,
                    fontSize: '0.68rem',
                    ml: 1,
                    bgcolor: selected ? theme.md3.primaryContainer : theme.md3.surfaceContainerHigh,
                    color: selected ? theme.md3.onPrimaryContainer : 'text.secondary'
                  })}
                />
              </ListItemButton>
            );
          })
        )}
      </List>
    </Dialog>
  );
};
