import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Avatar,
  Box,
  Chip,
  ClickAwayListener,
  IconButton,
  InputBase,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
  Tooltip,
  Typography
} from '@mui/material';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import MicRoundedIcon from '@mui/icons-material/MicRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import CalculateRoundedIcon from '@mui/icons-material/CalculateRounded';
import SwapHorizRoundedIcon from '@mui/icons-material/SwapHorizRounded';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import LinkRoundedIcon from '@mui/icons-material/LinkRounded';
import TabRoundedIcon from '@mui/icons-material/TabRounded';
import BookmarkBorderRoundedIcon from '@mui/icons-material/BookmarkBorderRounded';
import RestoreRoundedIcon from '@mui/icons-material/RestoreRounded';
import { useApp } from '../context/AppContext';
import { useNotify } from '../context/NotificationContext';
import { SEARCH_ENGINES, type SearchEngineKey } from '../types/app';
import { evaluateOmnibarExpression } from '../services/mathEval';
import { StorageService } from '../services/storage';
import {
  focusOrOpenBrowserResult,
  getOpenChromeTabs,
  getRecentlyClosedTabs,
  searchChromeBookmarks,
  type BrowserEntryResult
} from '../services/chromeBrowserData';
import { PixelClockHero } from './PixelClockHero';

export const HeroStage: React.FC = () => {
  const { settings, updateSettings, pages } = useApp();
  const { notify } = useNotify();

  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [browserMatches, setBrowserMatches] = useState<BrowserEntryResult[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [engineAnchor, setEngineAnchor] = useState<HTMLElement | null>(null);
  const [listening, setListening] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    StorageService.get<{ omni_recent_searches?: string[] }>('omni_recent_searches').then((d) => {
      if (Array.isArray(d.omni_recent_searches)) setRecentSearches(d.omni_recent_searches);
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName.toLowerCase() || '';
      const isInput = tag === 'input' || tag === 'textarea';
      if (e.key === '/' && !isInput) {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const clean = query.trim();
    if (!clean) {
      setBrowserMatches([]);
      return;
    }
    let cancelled = false;
    Promise.all([
      getOpenChromeTabs(clean, 3),
      searchChromeBookmarks(clean, 3),
      getRecentlyClosedTabs(clean, 2)
    ]).then(([tabs, bms, closed]) => {
      if (!cancelled) setBrowserMatches([...tabs, ...bms, ...closed]);
    });
    return () => {
      cancelled = true;
    };
  }, [query]);

  const evalResult = useMemo(() => evaluateOmnibarExpression(query), [query]);

  const executeSearch = async (rawTerm: string) => {
    const q = rawTerm.trim();
    if (!q) return;

    const nextRecent = [q, ...recentSearches.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 20);
    setRecentSearches(nextRecent);
    await StorageService.set({ omni_recent_searches: nextRecent });

    if (
      /^(https?:\/\/|www\.)[^\s/$.?#].[^\s]*$/i.test(q) ||
      /^[a-z0-9]+([-.][a-z0-9]+)*\.[a-z]{2,5}(:[0-9]{1,5})?(\/.*)?$/i.test(q)
    ) {
      window.location.href = q.startsWith('http://') || q.startsWith('https://') ? q : `https://${q}`;
      return;
    }

    const engine = SEARCH_ENGINES[settings.searchEngine] || SEARCH_ENGINES.google;
    window.location.href = `${engine.url}${encodeURIComponent(q)}`;
  };

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list: { title: string; sub: string; kind: 'link' | 'history' | 'tab' | 'bookmark' | 'closed'; action: () => void }[] = [];
    if (q) {
      pages.forEach((p) =>
        p.boards.forEach((b) =>
          b.links.forEach((sc) => {
            if (list.length < 3 && (sc.title.toLowerCase().includes(q) || sc.url.toLowerCase().includes(q))) {
              list.push({
                title: sc.title,
                sub: sc.url,
                kind: 'link',
                action: () => { window.location.href = sc.url; }
              });
            }
          })
        )
      );
      browserMatches.forEach((bm) => {
        if (list.length < 7) {
          list.push({
            title: bm.title,
            sub: `${bm.source === 'tab' ? 'Open Tab' : bm.source === 'closed' ? 'Recently Closed' : 'Chrome Bookmark'} • ${bm.url}`,
            kind: bm.source,
            action: () => focusOrOpenBrowserResult(bm)
          });
        }
      });
    }
    recentSearches.forEach((term) => {
      if (list.length < 9 && (!q || term.toLowerCase().includes(q))) {
        list.push({
          title: term,
          sub: 'Recent search',
          kind: 'history',
          action: () => executeSearch(term)
        });
      }
    });
    return list;
  }, [browserMatches, pages, query, recentSearches]);

  const handleVoiceSearch = async () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      notify({ title: 'Voice Unavailable', message: 'Speech recognition is not supported in this browser.', type: 'warning', recordHistory: false });
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
    } catch {
      notify({ title: 'Microphone Access', message: 'Allow microphone permission to use voice search.', type: 'warning', recordHistory: false });
      return;
    }

    const recognition = new SpeechRec() as {
      lang: string;
      onstart: () => void;
      onresult: (e: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };
    recognition.lang = navigator.language || 'en-US';
    recognition.onstart = () => setListening(true);
    recognition.onresult = (e) => {
      const t = e.results[0][0].transcript;
      setQuery(t);
      setListening(false);
      executeSearch(t);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const currentEngine = SEARCH_ENGINES[settings.searchEngine] || SEARCH_ENGINES.google;

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: 2.5,
        width: '100%'
      }}
    >
      <PixelClockHero />

      {/* Signature Pixel Search Bar Pill */}
      {settings.showSearch && (
        <ClickAwayListener onClickAway={() => setDropdownOpen(false)}>
          <Box sx={{ position: 'relative', maxWidth: 640, width: '100%', zIndex: 40 }}>
            <Paper
              component="form"
              onSubmit={(e: React.FormEvent) => {
                e.preventDefault();
                if (activeIdx >= 0 && suggestions[activeIdx]) {
                  suggestions[activeIdx].action();
                } else {
                  executeSearch(query);
                }
              }}
              sx={(theme) => ({
                display: 'flex',
                alignItems: 'center',
                height: 58,
                pl: 1.25,
                pr: 1,
                gap: 1.25,
                borderRadius: '999px',
                bgcolor: theme.md3.surfaceContainerHigh,
                boxShadow: '0 8px 28px rgba(0, 0, 0, 0.18)',
                '&:focus-within': {
                  borderColor: 'primary.main',
                  boxShadow: '0 12px 36px rgba(0, 0, 0, 0.25)'
                }
              })}
            >
              <Chip
                avatar={
                  <Avatar
                    src={`https://www.google.com/s2/favicons?domain=${currentEngine.domain}&sz=64`}
                    alt={currentEngine.name}
                    sx={{ width: 20, height: 20, bgcolor: 'background.paper' }}
                  >
                    {currentEngine.name.charAt(0)}
                  </Avatar>
                }
                label={currentEngine.name}
                deleteIcon={<KeyboardArrowDownRoundedIcon />}
                onDelete={(e) => setEngineAnchor(e.currentTarget as HTMLElement)}
                onClick={(e) => setEngineAnchor(e.currentTarget)}
                sx={(theme) => ({
                  fontWeight: 600,
                  borderRadius: '999px',
                  height: 38,
                  bgcolor: theme.md3.primaryContainer,
                  color: theme.md3.onPrimaryContainer,
                  '& .MuiChip-deleteIcon': { color: theme.md3.onPrimaryContainer }
                })}
              />

              <InputBase
                inputRef={searchInputRef}
                value={query}
                onFocus={() => setDropdownOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIdx(-1);
                  setDropdownOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Tab' && evalResult) {
                    e.preventDefault();
                    setQuery(evalResult.result);
                    navigator.clipboard?.writeText(evalResult.result).catch(() => {});
                  } else if (e.key === 'ArrowDown' && suggestions.length > 0) {
                    e.preventDefault();
                    setActiveIdx((i) => (i + 1) % suggestions.length);
                  } else if (e.key === 'ArrowUp' && suggestions.length > 0) {
                    e.preventDefault();
                    setActiveIdx((i) => (i - 1 + suggestions.length) % suggestions.length);
                  } else if (e.key === 'Escape') {
                    setDropdownOpen(false);
                    searchInputRef.current?.blur();
                  }
                }}
                placeholder={`Search ${currentEngine.name}, calculate math, or open URL...`}
                sx={{ flex: 1, fontSize: '0.96rem' }}
              />

              {evalResult && (
                <Chip
                  size="small"
                  label={`= ${evalResult.result}`}
                  onClick={() => {
                    setQuery(evalResult.result);
                    navigator.clipboard?.writeText(evalResult.result).catch(() => {});
                  }}
                  sx={(theme) => ({
                    bgcolor: theme.md3.primaryContainer,
                    color: theme.md3.onPrimaryContainer,
                    fontWeight: 700,
                    height: 30
                  })}
                />
              )}

              <Tooltip title="Voice search">
                <IconButton
                  size="medium"
                  onClick={handleVoiceSearch}
                  color={listening ? 'error' : 'default'}
                  sx={{ width: 38, height: 38 }}
                >
                  <MicRoundedIcon fontSize="small" />
                </IconButton>
              </Tooltip>

              <IconButton
                type="submit"
                sx={{
                  width: 42,
                  height: 42,
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  '&:hover': { bgcolor: 'primary.main', opacity: 0.9 }
                }}
              >
                {query.trim() ? <ArrowForwardRoundedIcon fontSize="small" /> : <SearchRoundedIcon fontSize="small" />}
              </IconButton>
            </Paper>

            {/* Engine Selector Menu */}
            <Menu anchorEl={engineAnchor} open={Boolean(engineAnchor)} onClose={() => setEngineAnchor(null)}>
              {(Object.keys(SEARCH_ENGINES) as SearchEngineKey[]).map((key) => {
                const eng = SEARCH_ENGINES[key];
                return (
                  <MenuItem
                    key={key}
                    selected={settings.searchEngine === key}
                    onClick={() => {
                      updateSettings({ searchEngine: key });
                      setEngineAnchor(null);
                    }}
                    sx={{ gap: 1.5, py: 1 }}
                  >
                    <Avatar
                      src={`https://www.google.com/s2/favicons?domain=${eng.domain}&sz=32`}
                      sx={{ width: 18, height: 18 }}
                    >
                      {eng.name.charAt(0)}
                    </Avatar>
                    <Typography sx={{ fontWeight: 600 }} variant="body2">
                      {eng.name}
                    </Typography>
                  </MenuItem>
                );
              })}
            </Menu>

            {/* Instant Eval + Suggestions Dropdown */}
            {dropdownOpen && (evalResult || suggestions.length > 0) && (
              <Paper
                sx={(theme) => ({
                  position: 'absolute',
                  top: 'calc(100% + 10px)',
                  left: 0,
                  right: 0,
                  borderRadius: '24px',
                  overflow: 'hidden',
                  textAlign: 'left',
                  bgcolor: theme.md3.surfaceContainerHigh,
                  boxShadow: '0 20px 44px rgba(0, 0, 0, 0.34)'
                })}
              >
                {evalResult && (
                  <Box
                    onClick={() => {
                      navigator.clipboard?.writeText(evalResult.result).catch(() => {});
                      notify({ title: 'Copied', message: `Copied ${evalResult.result}`, type: 'success', recordHistory: false, duration: 2000 });
                    }}
                    sx={(theme) => ({
                      px: 2.25,
                      py: 1.5,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      bgcolor: theme.md3.primaryContainer,
                      color: theme.md3.onPrimaryContainer
                    })}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                      {evalResult.kind === 'unit' ? <SwapHorizRoundedIcon fontSize="small" /> : <CalculateRoundedIcon fontSize="small" />}
                      <Box>
                        <Typography sx={{ fontWeight: 700 }} variant="subtitle1">
                          = {evalResult.result}
                        </Typography>
                        <Typography variant="caption" sx={{ opacity: 0.85 }}>
                          {evalResult.expr} • Click or Tab to copy
                        </Typography>
                      </Box>
                    </Box>
                    <Chip label={evalResult.kind === 'unit' ? 'Convert' : 'Math'} size="small" />
                  </Box>
                )}

                {suggestions.length > 0 && (
                  <List dense disablePadding sx={{ p: 0.75 }}>
                    {suggestions.map((item, idx) => (
                      <ListItemButton
                        key={`${item.title}_${idx}`}
                        selected={idx === activeIdx}
                        onClick={item.action}
                        sx={{ borderRadius: 3 }}
                      >
                        <ListItemIcon sx={{ minWidth: 34 }}>
                          {item.kind === 'tab' ? (
                            <TabRoundedIcon fontSize="small" color="primary" />
                          ) : item.kind === 'bookmark' ? (
                            <BookmarkBorderRoundedIcon fontSize="small" />
                          ) : item.kind === 'closed' ? (
                            <RestoreRoundedIcon fontSize="small" />
                          ) : item.kind === 'link' ? (
                            <LinkRoundedIcon fontSize="small" />
                          ) : (
                            <HistoryRoundedIcon fontSize="small" />
                          )}
                        </ListItemIcon>
                        <ListItemText
                          primary={item.title}
                          secondary={item.sub}
                          slotProps={{ primary: { variant: 'body2', sx: { fontWeight: 600 } }, secondary: { variant: 'caption', noWrap: true } }}
                        />
                      </ListItemButton>
                    ))}
                  </List>
                )}
              </Paper>
            )}
          </Box>
        </ClickAwayListener>
      )}
    </Box>
  );
};
