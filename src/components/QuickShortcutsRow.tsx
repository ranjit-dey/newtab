import React from 'react';
import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { useApp } from '../context/AppContext';
import { FaviconThumb } from './FaviconThumb';
import { SHORTCUT_SHAPE_STYLES } from '../theme/tokens';

export const QuickShortcutsRow: React.FC = () => {
  const { settings, quickDockLinks, removeQuickDockLink, openAddLinkModal, privacyBlur } = useApp();

  if (!settings.showQuickDock) return null;

  const shapeCfg = SHORTCUT_SHAPE_STYLES[settings.shortcutShape] || SHORTCUT_SHAPE_STYLES.squircle;

  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: 720,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: 1.5,
        filter: privacyBlur ? 'blur(8px)' : 'none',
        transition: 'filter 0.2s ease',
        '&:hover': privacyBlur ? { filter: 'blur(2px)' } : undefined
      }}
    >
      {quickDockLinks.map((link) => (
        <Box
          key={link.id}
          sx={{
            position: 'relative',
            width: 78,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 0.75,
            '&:hover .quick-remove': { opacity: 1 }
          }}
        >
          <Box
            component="a"
            href={link.url}
            target={settings.openLinksNewTab ? '_blank' : undefined}
            rel={settings.openLinksNewTab ? 'noopener noreferrer' : undefined}
            sx={(theme) => ({
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 0.75,
              width: '100%',
              py: 1,
              px: 0.5,
              borderRadius: '20px',
              textDecoration: 'none',
              color: 'text.primary',
              bgcolor: theme.md3.surfaceContainerLow,
              transition: 'transform 0.18s cubic-bezier(0.2, 0, 0, 1), background-color 0.18s ease',
              '&:hover': {
                bgcolor: theme.md3.surfaceContainerHigh,
                transform: 'translateY(-2px)'
              }
            })}
          >
            <FaviconThumb
              url={link.url}
              title={link.title}
              shape={settings.shortcutShape}
              size={44}
            />
            <Typography
              variant="caption"
              noWrap
              sx={{ fontWeight: 600, fontSize: '0.72rem', maxWidth: 68, textAlign: 'center' }}
            >
              {link.title}
            </Typography>
          </Box>

          <IconButton
            size="small"
            className="quick-remove"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              removeQuickDockLink(link.id);
            }}
            sx={(theme) => ({
              position: 'absolute',
              top: 2,
              right: 2,
              opacity: 0,
              p: 0.25,
              bgcolor: theme.md3.surfaceContainerHighest,
              transition: 'opacity 0.15s ease',
              '&:hover': { color: 'error.main' }
            })}
          >
            <CloseRoundedIcon sx={{ fontSize: 12 }} />
          </IconButton>
        </Box>
      ))}

      {/* Add Quick Shortcut Tile */}
      <Tooltip title="Add quick shortcut">
        <Box
          component="button"
          type="button"
          onClick={() => openAddLinkModal('quick_dock')}
          sx={(theme) => ({
            width: 78,
            py: 1,
            px: 0.5,
            border: 'none',
            borderRadius: '20px',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 0.75,
            bgcolor: theme.md3.surfaceContainerLow,
            color: 'text.secondary',
            transition: 'transform 0.18s cubic-bezier(0.2, 0, 0, 1), background-color 0.18s ease',
            '&:hover': {
              bgcolor: theme.md3.primaryContainer,
              color: theme.md3.onPrimaryContainer,
              transform: 'translateY(-2px)'
            }
          })}
        >
          <Box
            sx={(theme) => ({
              width: 44,
              height: 44,
              borderRadius: shapeCfg.borderRadius,
              clipPath: shapeCfg.clipPath,
              bgcolor: theme.md3.primaryContainer,
              color: theme.md3.onPrimaryContainer,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            })}
          >
            <AddRoundedIcon sx={{ fontSize: 22 }} />
          </Box>
          <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.72rem' }}>
            Add
          </Typography>
        </Box>
      </Tooltip>
    </Box>
  );
};
