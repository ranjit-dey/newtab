import React, { useState } from 'react';
import { Box, Collapse, IconButton, Tooltip, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { useApp } from '../context/AppContext';
import { FaviconThumb } from './FaviconThumb';
import { SHORTCUT_SHAPE_STYLES } from '../theme/tokens';

export const QuickShortcutsRow: React.FC = () => {
  const {
    settings,
    quickDockLinks,
    removeQuickDockLink,
    reorderQuickDockLinks,
    openAddLinkModal,
    privacyBlur
  } = useApp();

  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  const shapeCfg = SHORTCUT_SHAPE_STYLES[settings.shortcutShape] || SHORTCUT_SHAPE_STYLES.squircle;

  return (
    <Collapse in={settings.showQuickDock} timeout={240} unmountOnExit sx={{ width: '100%', maxWidth: 740 }}>
      <Box
        sx={{
          width: '100%',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: 1.25,
        filter: privacyBlur ? 'blur(8px)' : 'none',
        transition: 'filter 0.2s ease',
        '&:hover': privacyBlur ? { filter: 'blur(2px)' } : undefined
      }}
    >
      {quickDockLinks.map((link, idx) => (
        <Tooltip
          key={link.id}
          title={settings.showShortcutNames ? '' : `${link.title}${idx < 9 && settings.showShortcutIndexes ? ` (Alt+${idx + 1})` : ''}`}
          disableHoverListener={settings.showShortcutNames}
        >
          <Box
            data-ctx="quick-link"
            data-link-id={link.id}
            draggable
            onDragStart={() => setDragId(link.id)}
            onDragEnd={() => {
              setDragId(null);
              setOverId(null);
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setOverId(link.id);
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (dragId && dragId !== link.id) reorderQuickDockLinks(dragId, link.id);
              setDragId(null);
              setOverId(null);
            }}
            sx={{
              position: 'relative',
              width: settings.showShortcutNames ? 78 : 62,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 0.75,
              outline: overId === link.id ? '2px solid' : 'none',
              outlineColor: 'primary.main',
              borderRadius: '20px',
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
              {settings.showShortcutNames && (
                <Typography
                  variant="caption"
                  noWrap
                  sx={{ fontWeight: 600, fontSize: '0.72rem', maxWidth: 68, textAlign: 'center' }}
                >
                  {link.title}
                </Typography>
              )}
            </Box>

            {settings.showShortcutIndexes && idx < 9 && (
              <Box
                sx={(theme) => ({
                  position: 'absolute',
                  top: 4,
                  left: 4,
                  minWidth: 17,
                  height: 17,
                  px: 0.4,
                  borderRadius: '999px',
                  bgcolor: theme.md3.secondaryContainer,
                  color: theme.md3.onSecondaryContainer,
                  fontSize: '0.62rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  pointerEvents: 'none'
                })}
              >
                {idx + 1}
              </Box>
            )}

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
        </Tooltip>
      ))}

      {/* Add Quick Shortcut Tile */}
      <Tooltip title="Add quick shortcut">
        <Box
          component="button"
          type="button"
          onClick={() => openAddLinkModal('quick_dock')}
          sx={(theme) => ({
            width: settings.showShortcutNames ? 78 : 62,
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
          {settings.showShortcutNames && (
            <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.72rem' }}>
              Add
            </Typography>
          )}
        </Box>
      </Tooltip>
      </Box>
    </Collapse>
  );
};
