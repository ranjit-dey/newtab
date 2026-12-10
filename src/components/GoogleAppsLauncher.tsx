import React, { useEffect, useState } from 'react';
import {
  Avatar,
  Box,
  Divider,
  IconButton,
  Popover,
  Tooltip,
  Typography
} from '@mui/material';
import AppsRoundedIcon from '@mui/icons-material/AppsRounded';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import PhotoLibraryOutlinedIcon from '@mui/icons-material/PhotoLibraryOutlined';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import { useApp } from '../context/AppContext';
import { StorageService } from '../services/storage';

interface GoogleAppEntry {
  id: string;
  name: string;
  url: string;
  domain: string;
}

const ALL_GOOGLE_APPS: GoogleAppEntry[] = [
  { id: 'account', name: 'Account', url: 'https://myaccount.google.com', domain: 'myaccount.google.com' },
  { id: 'drive', name: 'Drive', url: 'https://drive.google.com', domain: 'drive.google.com' },
  { id: 'gmail', name: 'Gmail', url: 'https://mail.google.com', domain: 'mail.google.com' },
  { id: 'youtube', name: 'YouTube', url: 'https://www.youtube.com', domain: 'youtube.com' },
  { id: 'gemini', name: 'Gemini', url: 'https://gemini.google.com', domain: 'gemini.google.com' },
  { id: 'maps', name: 'Maps', url: 'https://maps.google.com', domain: 'maps.google.com' },
  { id: 'search', name: 'Search', url: 'https://www.google.com', domain: 'google.com' },
  { id: 'calendar', name: 'Calendar', url: 'https://calendar.google.com', domain: 'calendar.google.com' },
  { id: 'news', name: 'News', url: 'https://news.google.com', domain: 'news.google.com' },
  { id: 'photos', name: 'Photos', url: 'https://photos.google.com', domain: 'photos.google.com' },
  { id: 'meet', name: 'Meet', url: 'https://meet.google.com', domain: 'meet.google.com' },
  { id: 'translate', name: 'Translate', url: 'https://translate.google.com', domain: 'translate.google.com' },
  { id: 'docs', name: 'Docs', url: 'https://docs.google.com', domain: 'docs.google.com' },
  { id: 'sheets', name: 'Sheets', url: 'https://sheets.google.com', domain: 'sheets.google.com' },
  { id: 'slides', name: 'Slides', url: 'https://slides.google.com', domain: 'slides.google.com' },
  { id: 'keep', name: 'Keep', url: 'https://keep.google.com', domain: 'keep.google.com' },
  { id: 'contacts', name: 'Contacts', url: 'https://contacts.google.com', domain: 'contacts.google.com' },
  { id: 'store', name: 'Web Store', url: 'https://chromewebstore.google.com', domain: 'chromewebstore.google.com' }
];

const DEFAULT_FAVORITE_IDS = ['account', 'drive', 'gmail', 'youtube', 'gemini', 'maps', 'search', 'calendar', 'news'];

export const GoogleAppsLauncher: React.FC = () => {
  const { settings } = useApp();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [editing, setEditing] = useState(false);
  const [favIds, setFavIds] = useState<string[]>(DEFAULT_FAVORITE_IDS);

  useEffect(() => {
    StorageService.get<{ google_apps_favorites?: string[] }>('google_apps_favorites').then((d) => {
      if (Array.isArray(d.google_apps_favorites) && d.google_apps_favorites.length > 0) {
        setFavIds(d.google_apps_favorites);
      }
    });
  }, []);

  const toggleFavorite = (id: string) => {
    const next = favIds.includes(id) ? favIds.filter((x) => x !== id) : [...favIds, id];
    setFavIds(next);
    StorageService.set({ google_apps_favorites: next });
  };

  const favoriteApps = ALL_GOOGLE_APPS.filter((a) => favIds.includes(a.id));
  const otherApps = ALL_GOOGLE_APPS.filter((a) => !favIds.includes(a.id));

  const targetAttr = settings.openLinksNewTab ? '_blank' : undefined;
  const relAttr = settings.openLinksNewTab ? 'noopener noreferrer' : undefined;

  const renderTile = (app: GoogleAppEntry, isFav: boolean) => (
    <Box
      key={app.id}
      component={editing ? 'div' : 'a'}
      href={editing ? undefined : app.url}
      target={editing ? undefined : targetAttr}
      rel={editing ? undefined : relAttr}
      onClick={() => {
        if (editing) {
          toggleFavorite(app.id);
        } else {
          setAnchorEl(null);
        }
      }}
      sx={(theme) => ({
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 0.75,
        py: 1.25,
        px: 0.75,
        borderRadius: '18px',
        textDecoration: 'none',
        color: 'text.primary',
        cursor: 'pointer',
        transition: 'background-color 0.16s ease, transform 0.16s cubic-bezier(0.2, 0, 0, 1)',
        '&:hover': {
          bgcolor: theme.md3.surfaceContainerHigh,
          transform: 'translateY(-1px)'
        }
      })}
    >
      {editing && (
        <Box
          sx={(theme) => ({
            position: 'absolute',
            top: 4,
            right: 4,
            width: 18,
            height: 18,
            borderRadius: '50%',
            bgcolor: isFav ? theme.md3.primaryContainer : theme.md3.surfaceContainerHighest,
            color: isFav ? theme.md3.onPrimaryContainer : 'text.secondary',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          })}
        >
          <StarRoundedIcon sx={{ fontSize: 12 }} />
        </Box>
      )}
      <Avatar
        src={`https://www.google.com/s2/favicons?domain=${app.domain}&sz=64`}
        alt={app.name}
        sx={{ width: 34, height: 34, bgcolor: 'transparent' }}
      >
        {app.name.charAt(0)}
      </Avatar>
      <Typography variant="caption" sx={{ fontWeight: 500, fontSize: '0.74rem' }} noWrap>
        {app.name}
      </Typography>
    </Box>
  );

  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
      {/* M3 Connected Button Group: Gmail + Images + Apps Launcher */}
      <Box
        component="a"
        href="https://mail.google.com"
        target={targetAttr}
        rel={relAttr}
        sx={(theme) => ({
          height: 40,
          px: 1.65,
          borderRadius: '20px 8px 8px 20px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.85,
          textDecoration: 'none',
          bgcolor: theme.md3.surfaceContainerLow,
          color: 'text.primary',
          fontSize: '0.82rem',
          fontWeight: 600,
          transition: 'background-color 0.16s ease',
          '&:hover': {
            bgcolor: theme.md3.secondaryContainer,
            color: theme.md3.onSecondaryContainer
          }
        })}
      >
        <MailOutlineRoundedIcon sx={{ fontSize: 17 }} />
        <span>Gmail</span>
      </Box>

      <Box
        component="a"
        href="https://www.google.com/imghp"
        target={targetAttr}
        rel={relAttr}
        sx={(theme) => ({
          height: 40,
          px: 1.65,
          borderRadius: '8px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.85,
          textDecoration: 'none',
          bgcolor: theme.md3.surfaceContainerLow,
          color: 'text.primary',
          fontSize: '0.82rem',
          fontWeight: 600,
          transition: 'background-color 0.16s ease',
          '&:hover': {
            bgcolor: theme.md3.secondaryContainer,
            color: theme.md3.onSecondaryContainer
          }
        })}
      >
        <PhotoLibraryOutlinedIcon sx={{ fontSize: 17 }} />
        <span>Images</span>
      </Box>

      <Tooltip title="Google apps">
        <Box
          component="button"
          type="button"
          onClick={(e) => setAnchorEl(e.currentTarget)}
          sx={(theme) => ({
            height: 40,
            px: 1.4,
            border: 'none',
            cursor: 'pointer',
            borderRadius: Boolean(anchorEl) ? '999px' : '8px 20px 20px 8px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: Boolean(anchorEl) ? theme.md3.primaryContainer : theme.md3.surfaceContainerLow,
            color: Boolean(anchorEl) ? theme.md3.onPrimaryContainer : 'text.primary',
            transition: 'all 0.18s cubic-bezier(0.2, 0, 0, 1)',
            '&:hover': { bgcolor: theme.md3.surfaceContainerHigh }
          })}
        >
          <AppsRoundedIcon fontSize="small" />
        </Box>
      </Tooltip>

      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={() => {
          setAnchorEl(null);
          setEditing(false);
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{ mt: 1.25 }}
      >
        <Box
          sx={(theme) => ({
            width: 320,
            maxHeight: 460,
            overflowY: 'auto',
            p: 1.5,
            bgcolor: theme.md3.surfaceContainer
          })}
        >
          <Box
            sx={(theme) => ({
              p: 1.75,
              borderRadius: '24px',
              bgcolor: theme.md3.surfaceContainerLow
            })}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.25, px: 0.5 }}>
              <Typography sx={{ fontWeight: 600 }} variant="subtitle1">
                Your favourites
              </Typography>
              <Tooltip title={editing ? 'Done editing favourites' : 'Customize favourites'}>
                <IconButton
                  size="small"
                  onClick={() => setEditing((v) => !v)}
                  sx={(theme) => ({
                    bgcolor: editing ? theme.md3.primaryContainer : theme.md3.surfaceContainerHigh,
                    color: editing ? theme.md3.onPrimaryContainer : 'text.primary'
                  })}
                >
                  {editing ? <CheckRoundedIcon fontSize="small" /> : <EditRoundedIcon fontSize="small" />}
                </IconButton>
              </Tooltip>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 0.75 }}>
              {favoriteApps.map((app) => renderTile(app, true))}
            </Box>
          </Box>

          {otherApps.length > 0 && (
            <>
              <Divider sx={{ my: 1.5, opacity: 0.5 }} />
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 0.75, px: 0.75 }}>
                {otherApps.map((app) => renderTile(app, false))}
              </Box>
            </>
          )}
        </Box>
      </Popover>
    </Box>
  );
};
