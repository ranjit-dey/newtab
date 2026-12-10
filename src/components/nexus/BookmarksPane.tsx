import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  IconButton,
  InputBase,
  Paper,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';
import BookmarkBorderRoundedIcon from '@mui/icons-material/BookmarkBorderRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import { useApp } from '../../context/AppContext';
import { useNotify } from '../../context/NotificationContext';
import { FaviconThumb } from '../FaviconThumb';
import {
  getChromeBookmarksList,
  searchChromeBookmarks,
  type BrowserEntryResult
} from '../../services/chromeBrowserData';

export const BookmarksPane: React.FC = () => {
  const {
    settings,
    pages,
    activePageId,
    addBookmark,
    removeBookmark,
    addQuickDockLink
  } = useApp();
  const { notify } = useNotify();

  const [tab, setTab] = useState<'boards' | 'chrome'>('boards');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const activePage = pages.find((p) => p.id === activePageId) || pages[0];
  const [targetBoardId, setTargetBoardId] = useState<string>(activePage?.boards[0]?.id || 'quick_dock');

  const [chromeQuery, setChromeQuery] = useState('');
  const [chromeBookmarks, setChromeBookmarks] = useState<BrowserEntryResult[]>([]);

  useEffect(() => {
    if (activePage && targetBoardId !== 'quick_dock' && !activePage.boards.some((b) => b.id === targetBoardId)) {
      setTargetBoardId(activePage.boards[0]?.id || 'quick_dock');
    }
  }, [activePage, targetBoardId]);

  useEffect(() => {
    if (tab !== 'chrome') return;
    let cancelled = false;
    const loader = chromeQuery.trim()
      ? searchChromeBookmarks(chromeQuery, 30)
      : getChromeBookmarksList(40);
    loader.then((list) => {
      if (!cancelled) setChromeBookmarks(list);
    });
    return () => {
      cancelled = true;
    };
  }, [chromeQuery, tab]);

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = url.trim();
    if (!cleanUrl) return;
    const label = title.trim() || cleanUrl.replace(/^https?:\/\//i, '').split('/')[0];
    if (targetBoardId === 'quick_dock') {
      addQuickDockLink(label, cleanUrl);
      notify({ title: 'Bookmark Saved', message: `Pinned "${label}" below search bar.`, type: 'success', recordHistory: false, duration: 2200 });
    } else {
      addBookmark(targetBoardId, label, cleanUrl);
    }
    setTitle('');
    setUrl('');
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      {/* Add Bookmark Card directly inside Sidebar */}
      <Box
        component="form"
        onSubmit={handleQuickAdd}
        sx={(theme) => ({
          p: 1.5,
          borderRadius: '22px',
          bgcolor: theme.md3.surfaceContainer,
          display: 'flex',
          flexDirection: 'column',
          gap: 1
        })}
      >
        <Typography variant="caption" color="primary.main" sx={{ fontWeight: 700, px: 0.5 }}>
          Quick Add Bookmark
        </Typography>
        <Paper sx={(theme) => ({ px: 1.5, py: 0.4, borderRadius: '14px', bgcolor: theme.md3.surfaceContainerHigh })}>
          <InputBase
            fullWidth
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (e.g. GitHub)"
            sx={{ fontSize: 13 }}
          />
        </Paper>
        <Paper sx={(theme) => ({ px: 1.5, py: 0.4, borderRadius: '14px', bgcolor: theme.md3.surfaceContainerHigh })}>
          <InputBase
            fullWidth
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="URL (e.g. github.com)"
            sx={{ fontSize: 13 }}
          />
        </Paper>

        {/* Destination Target Chips */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
          {(activePage?.boards || []).map((b) => {
            const active = targetBoardId === b.id;
            return (
              <Chip
                key={b.id}
                label={b.title}
                size="small"
                onClick={() => setTargetBoardId(b.id)}
                sx={(theme) => ({
                  fontSize: '0.68rem',
                  fontWeight: active ? 700 : 500,
                  bgcolor: active ? theme.md3.secondaryContainer : theme.md3.surfaceContainerHigh,
                  color: active ? theme.md3.onSecondaryContainer : 'text.secondary'
                })}
              />
            );
          })}
          <Chip
            label="Quick Dock"
            size="small"
            onClick={() => setTargetBoardId('quick_dock')}
            sx={(theme) => ({
              fontSize: '0.68rem',
              fontWeight: targetBoardId === 'quick_dock' ? 700 : 500,
              bgcolor: targetBoardId === 'quick_dock' ? theme.md3.secondaryContainer : theme.md3.surfaceContainerHigh,
              color: targetBoardId === 'quick_dock' ? theme.md3.onSecondaryContainer : 'text.secondary'
            })}
          />
        </Box>

        <Button type="submit" variant="contained" size="small" startIcon={<AddRoundedIcon />}>
          Save Bookmark
        </Button>
      </Box>

      {/* M3 Connected View Switcher: Workspace Boards vs Chrome Bookmarks */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '4px' }}>
        {(
          [
            { key: 'boards', label: `Boards (${activePage?.name || 'Home'})` },
            { key: 'chrome', label: 'Chrome Bookmarks' }
          ] as const
        ).map((item, idx) => {
          const active = tab === item.key;
          return (
            <Box
              key={item.key}
              onClick={() => setTab(item.key)}
              sx={(theme) => ({
                py: 0.85,
                textAlign: 'center',
                fontSize: '0.75rem',
                fontWeight: active ? 700 : 600,
                cursor: 'pointer',
                borderRadius: active ? '999px' : idx === 0 ? '20px 6px 6px 20px' : '6px 20px 20px 6px',
                bgcolor: active ? theme.md3.secondaryContainer : theme.md3.surfaceContainer,
                color: active ? theme.md3.onSecondaryContainer : 'text.secondary'
              })}
            >
              {item.label}
            </Box>
          );
        })}
      </Box>

      {tab === 'boards' ? (
        <Stack spacing={1.25} sx={{ maxHeight: 300, overflowY: 'auto' }}>
          {(activePage?.boards || []).map((board) => (
            <Box key={board.id} sx={(theme) => ({ p: 1.25, borderRadius: '20px', bgcolor: theme.md3.surfaceContainer })}>
              <Typography variant="caption" color="primary.main" sx={{ fontWeight: 700, display: 'block', mb: 0.75, px: 0.5 }}>
                {board.title} ({board.links.length})
              </Typography>
              <Stack spacing={0.5}>
                {board.links.map((link) => (
                  <Box
                    key={link.id}
                    sx={(theme) => ({
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      px: 1,
                      py: 0.55,
                      borderRadius: '14px',
                      '&:hover': { bgcolor: theme.md3.surfaceContainerHigh }
                    })}
                  >
                    <FaviconThumb url={link.url} title={link.title} shape={settings.shortcutShape} size={26} />
                    <Box
                      component="a"
                      href={link.url}
                      target={settings.openLinksNewTab ? '_blank' : undefined}
                      rel={settings.openLinksNewTab ? 'noopener noreferrer' : undefined}
                      sx={{ flex: 1, minWidth: 0, textDecoration: 'none', color: 'text.primary' }}
                    >
                      <Typography variant="caption" noWrap sx={{ fontWeight: 600, display: 'block' }}>
                        {link.title}
                      </Typography>
                    </Box>
                    <Tooltip title="Pin to Quick Row below Search">
                      <IconButton
                        size="small"
                        onClick={() => {
                          addQuickDockLink(link.title, link.url);
                          notify({ title: 'Pinned', message: `${link.title} added below search bar.`, type: 'success', recordHistory: false, duration: 1800 });
                        }}
                        sx={{ p: 0.35 }}
                      >
                        <PushPinOutlinedIcon sx={{ fontSize: 13 }} />
                      </IconButton>
                    </Tooltip>
                    <IconButton size="small" onClick={() => removeBookmark(board.id, link.id)} sx={{ p: 0.35 }}>
                      <CloseRoundedIcon sx={{ fontSize: 13 }} />
                    </IconButton>
                  </Box>
                ))}
              </Stack>
            </Box>
          ))}
        </Stack>
      ) : (
        <Stack spacing={1}>
          <Paper sx={(theme) => ({ px: 1.5, py: 0.45, borderRadius: '999px', bgcolor: theme.md3.surfaceContainerHigh })}>
            <InputBase
              fullWidth
              value={chromeQuery}
              onChange={(e) => setChromeQuery(e.target.value)}
              placeholder="Search Chrome bookmarks..."
              sx={{ fontSize: 12.5 }}
            />
          </Paper>
          <Stack spacing={0.65} sx={{ maxHeight: 260, overflowY: 'auto' }}>
            {chromeBookmarks.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 3 }}>
                <BookmarkBorderRoundedIcon color="disabled" />
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  No Chrome bookmarks available in this context.
                </Typography>
              </Box>
            ) : (
              chromeBookmarks.map((bm) => (
                <Box
                  key={bm.id}
                  sx={(theme) => ({
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    px: 1.25,
                    py: 0.65,
                    borderRadius: '16px',
                    bgcolor: theme.md3.surfaceContainer
                  })}
                >
                  <FaviconThumb url={bm.url} title={bm.title} shape={settings.shortcutShape} size={26} />
                  <Box
                    component="a"
                    href={bm.url}
                    target={settings.openLinksNewTab ? '_blank' : undefined}
                    rel={settings.openLinksNewTab ? 'noopener noreferrer' : undefined}
                    sx={{ flex: 1, minWidth: 0, textDecoration: 'none', color: 'text.primary' }}
                  >
                    <Typography variant="caption" noWrap sx={{ fontWeight: 600, display: 'block' }}>
                      {bm.title}
                    </Typography>
                  </Box>
                  <Tooltip title="Import to active board">
                    <IconButton
                      size="small"
                      onClick={() => addBookmark(activePage?.boards[0]?.id || null, bm.title, bm.url)}
                      sx={{ p: 0.35 }}
                    >
                      <AddRoundedIcon sx={{ fontSize: 15 }} />
                    </IconButton>
                  </Tooltip>
                  <IconButton
                    size="small"
                    component="a"
                    href={bm.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ p: 0.35 }}
                  >
                    <OpenInNewRoundedIcon sx={{ fontSize: 13 }} />
                  </IconButton>
                </Box>
              ))
            )}
          </Stack>
        </Stack>
      )}
    </Box>
  );
};
