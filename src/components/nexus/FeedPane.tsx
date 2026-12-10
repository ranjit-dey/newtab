import React, { useEffect, useState } from 'react';
import {
  Box,
  CircularProgress,
  IconButton,
  InputBase,
  Paper,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import { useApp } from '../../context/AppContext';
import { useNotify } from '../../context/NotificationContext';
import { StorageService } from '../../services/storage';
import type { FeedArticle } from '../../types/app';

type FeedSourceKey = 'hn' | 'devto' | 'custom';

async function fetchHackerNews(): Promise<FeedArticle[]> {
  const idsRes = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json');
  const ids = (await idsRes.json()) as number[];
  const top = ids.slice(0, 12);
  const items = await Promise.all(
    top.map(async (id) => {
      const r = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
      return r.json();
    })
  );
  return items
    .filter((i) => i && i.title)
    .map((i) => ({
      id: `hn_${i.id}`,
      title: String(i.title),
      url: String(i.url || `https://news.ycombinator.com/item?id=${i.id}`),
      source: 'Hacker News',
      meta: `${i.score || 0} pts`
    }));
}

async function fetchDevTo(): Promise<FeedArticle[]> {
  const res = await fetch('https://dev.to/api/articles?top=1&per_page=12');
  const list = (await res.json()) as { id: number; title: string; url: string; positive_reactions_count?: number }[];
  return list.map((a) => ({
    id: `dev_${a.id}`,
    title: a.title,
    url: a.url,
    source: 'Dev.to',
    meta: `${a.positive_reactions_count || 0} likes`
  }));
}

async function fetchCustomRss(rssUrl: string): Promise<FeedArticle[]> {
  const res = await fetch(rssUrl);
  const xmlText = await res.text();
  const doc = new DOMParser().parseFromString(xmlText, 'text/xml');
  const entries = Array.from(doc.querySelectorAll('item, entry')).slice(0, 14);
  return entries.map((el, idx) => {
    const title = el.querySelector('title')?.textContent?.trim() || 'Untitled article';
    const linkEl = el.querySelector('link');
    const url = linkEl?.getAttribute('href') || linkEl?.textContent?.trim() || rssUrl;
    return {
      id: `rss_${idx}`,
      title,
      url,
      source: 'Custom RSS'
    };
  });
}

export const FeedPane: React.FC = () => {
  const { settings } = useApp();
  const { notify } = useNotify();

  const [source, setSource] = useState<FeedSourceKey>('hn');
  const [customUrl, setCustomUrl] = useState('');
  const [articles, setArticles] = useState<FeedArticle[]>([]);
  const [loading, setLoading] = useState(false);

  const loadFeed = async (src: FeedSourceKey, rssOverride?: string) => {
    setLoading(true);
    try {
      let list: FeedArticle[] = [];
      if (src === 'hn') list = await fetchHackerNews();
      else if (src === 'devto') list = await fetchDevTo();
      else if (rssOverride || customUrl) list = await fetchCustomRss((rssOverride || customUrl).trim());
      setArticles(list);
    } catch {
      notify({
        title: 'Feed Unavailable',
        message: 'Check internet connectivity or verify RSS feed URL.',
        type: 'warning',
        recordHistory: false
      });
      setArticles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    StorageService.get<{ custom_rss_url?: string }>('custom_rss_url').then((d) => {
      if (d.custom_rss_url) setCustomUrl(d.custom_rss_url);
      loadFeed('hn', d.custom_rss_url);
    });
  }, []);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      {/* M3 Connected Source Switcher */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
        <Box sx={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '3px' }}>
          {(
            [
              { key: 'hn', label: 'Hacker News' },
              { key: 'devto', label: 'Dev.to' },
              { key: 'custom', label: 'Custom RSS' }
            ] as const
          ).map((item, idx) => {
            const active = source === item.key;
            return (
              <Box
                key={item.key}
                onClick={() => {
                  setSource(item.key);
                  loadFeed(item.key);
                }}
                sx={(theme) => ({
                  py: 0.85,
                  px: 0.5,
                  textAlign: 'center',
                  fontSize: '0.72rem',
                  fontWeight: active ? 700 : 600,
                  cursor: 'pointer',
                  borderRadius: active ? '999px' : idx === 0 ? '20px 6px 6px 20px' : idx === 2 ? '6px 20px 20px 6px' : '6px',
                  bgcolor: active ? theme.md3.secondaryContainer : theme.md3.surfaceContainer,
                  color: active ? theme.md3.onSecondaryContainer : 'text.secondary'
                })}
              >
                {item.label}
              </Box>
            );
          })}
        </Box>
        <Tooltip title="Refresh Feed">
          <IconButton
            size="small"
            onClick={() => loadFeed(source)}
            sx={(theme) => ({ bgcolor: theme.md3.surfaceContainerHigh })}
          >
            <RefreshRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      {source === 'custom' && (
        <Paper
          component="form"
          onSubmit={(e: React.FormEvent) => {
            e.preventDefault();
            if (!customUrl.trim()) return;
            StorageService.set({ custom_rss_url: customUrl.trim() });
            loadFeed('custom', customUrl.trim());
          }}
          sx={(theme) => ({
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
            px: 1.5,
            py: 0.5,
            borderRadius: '999px',
            bgcolor: theme.md3.surfaceContainerHigh
          })}
        >
          <InputBase
            fullWidth
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
            placeholder="Paste RSS/Atom XML feed URL..."
            sx={{ fontSize: 12.5 }}
          />
          <IconButton type="submit" size="small" color="primary">
            <AddRoundedIcon fontSize="small" />
          </IconButton>
        </Paper>
      )}

      {loading ? (
        <Box sx={{ py: 5, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress size={24} />
        </Box>
      ) : (
        <Stack spacing={0.85} sx={{ maxHeight: 400, overflowY: 'auto' }}>
          {articles.length === 0 ? (
            <Typography variant="caption" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
              {source === 'custom' ? 'Enter any RSS XML URL above to read stories.' : 'No stories loaded.'}
            </Typography>
          ) : (
            articles.map((art) => (
              <Box
                key={art.id}
                component="a"
                href={art.url}
                target={settings.openLinksNewTab ? '_blank' : undefined}
                rel={settings.openLinksNewTab ? 'noopener noreferrer' : undefined}
                sx={(theme) => ({
                  p: 1.35,
                  borderRadius: '18px',
                  bgcolor: theme.md3.surfaceContainer,
                  textDecoration: 'none',
                  color: 'text.primary',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 1,
                  transition: 'background-color 0.15s ease',
                  '&:hover': { bgcolor: theme.md3.surfaceContainerHigh }
                })}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8rem', lineHeight: 1.35 }}>
                    {art.title}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem' }}>
                    {art.source}{art.meta ? ` • ${art.meta}` : ''}
                  </Typography>
                </Box>
                <OpenInNewRoundedIcon sx={{ fontSize: 14, opacity: 0.5, mt: 0.25, flexShrink: 0 }} />
              </Box>
            ))
          )}
        </Stack>
      )}
    </Box>
  );
};
