import React, { useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  IconButton,
  Paper,
  Tooltip,
  Typography
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { useApp } from '../context/AppContext';
import { SHORTCUT_SHAPE_STYLES, type ShortcutShape } from '../theme/tokens';

function getFaviconCandidates(url: string): string[] {
  const candidates: string[] = [];
  try {
    const parsed = new URL(url);
    if (typeof chrome !== 'undefined' && chrome.runtime?.getURL) {
      candidates.push(chrome.runtime.getURL(`_favicon/?pageUrl=${encodeURIComponent(url)}&size=64`));
    }
    candidates.push(`${parsed.origin}/favicon.ico`);
    candidates.push(`https://www.google.com/s2/favicons?domain=${parsed.hostname}&sz=128`);
    candidates.push(`https://icons.duckduckgo.com/ip3/${parsed.hostname}.ico`);
  } catch {
    // ignore
  }
  return candidates;
}

function getDomainLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

const FaviconThumb: React.FC<{ url: string; title: string; shape: ShortcutShape; compact: boolean }> = ({
  url,
  title,
  shape,
  compact
}) => {
  const [attempt, setAttempt] = useState(0);
  const candidates = React.useMemo(() => getFaviconCandidates(url), [url]);
  const shapeCfg = SHORTCUT_SHAPE_STYLES[shape] || SHORTCUT_SHAPE_STYLES.squircle;
  const size = compact ? 30 : 38;

  return (
    <Box
      sx={(theme) => ({
        width: size,
        height: size,
        borderRadius: shapeCfg.borderRadius,
        clipPath: shapeCfg.clipPath,
        bgcolor: theme.md3.surfaceContainerHighest,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        overflow: 'hidden'
      })}
    >
      {attempt < candidates.length ? (
        <Box
          component="img"
          src={candidates[attempt]}
          alt={title}
          onError={() => setAttempt((a) => a + 1)}
          onLoad={(e: React.SyntheticEvent<HTMLImageElement>) => {
            if (e.currentTarget.naturalWidth <= 1) setAttempt((a) => a + 1);
          }}
          sx={{ width: compact ? 16 : 22, height: compact ? 16 : 22, objectFit: 'contain' }}
        />
      ) : (
        <Avatar sx={{ width: size, height: size, fontSize: 13, fontWeight: 700, bgcolor: 'primary.main', color: 'primary.contrastText' }}>
          {(title || '?')[0].toUpperCase()}
        </Avatar>
      )}
    </Box>
  );
};

export const WorkspaceBoards: React.FC = () => {
  const {
    settings,
    pages,
    activePageId,
    setActivePageId,
    addPage,
    renamePage,
    deletePage,
    addBoard,
    renameBoard,
    deleteBoard,
    removeBookmark,
    moveBookmark,
    openAddLinkModal,
    openPrompt,
    privacyBlur,
    compactMode
  } = useApp();

  const [dragItem, setDragItem] = useState<{ linkId: string; fromBoardId: string } | null>(null);
  const [dragOverBoardId, setDragOverBoardId] = useState<string | null>(null);

  if (!settings.showShortcuts) return null;

  const activePage = pages.find((p) => p.id === activePageId) || pages[0];
  if (!activePage) return null;

  return (
    <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Material 3 Segmented Page Bar + Action Pills */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.25 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Paper
            sx={(theme) => ({
              display: 'inline-flex',
              alignItems: 'center',
              p: 0.5,
              gap: 0.4,
              borderRadius: '999px',
              bgcolor: theme.md3.surfaceContainerLow,
              maxWidth: '100%',
              overflowX: 'auto'
            })}
          >
            {pages.map((p) => {
              const selected = p.id === activePage.id;
              return (
                <Box
                  key={p.id}
                  onClick={() => setActivePageId(p.id)}
                  onDoubleClick={() =>
                    openPrompt({
                      title: 'Rename Page',
                      message: 'Update workspace page name:',
                      defaultValue: p.name,
                      onConfirm: (val) => renamePage(p.id, val)
                    })
                  }
                  sx={(theme) => ({
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.75,
                    px: 1.75,
                    py: 0.65,
                    borderRadius: '999px',
                    cursor: 'pointer',
                    userSelect: 'none',
                    bgcolor: selected ? theme.md3.secondaryContainer : 'transparent',
                    color: selected ? theme.md3.onSecondaryContainer : 'text.secondary',
                    fontWeight: selected ? 700 : 500,
                    fontSize: '0.82rem',
                    transition: 'all 0.18s cubic-bezier(0.2, 0, 0, 1)',
                    '&:hover': {
                      bgcolor: selected ? theme.md3.secondaryContainer : theme.md3.surfaceContainerHigh,
                      color: 'text.primary'
                    }
                  })}
                >
                  {selected && <CheckRoundedIcon sx={{ fontSize: 14 }} />}
                  <span>{p.name}</span>
                  {pages.length > 1 && (
                    <CloseRoundedIcon
                      sx={{ fontSize: 14, opacity: 0.55, '&:hover': { opacity: 1, color: 'error.main' } }}
                      onClick={(e) => {
                        e.stopPropagation();
                        openPrompt({
                          title: 'Delete Page',
                          message: `Remove page "${p.name}" and its boards?`,
                          defaultValue: '',
                          isConfirm: true,
                          isDanger: true,
                          onConfirm: () => deletePage(p.id)
                        });
                      }}
                    />
                  )}
                </Box>
              );
            })}
          </Paper>

          <Button
            size="small"
            startIcon={<AddRoundedIcon />}
            onClick={() =>
              openPrompt({
                title: 'New Workspace Page',
                message: 'Enter a name (e.g. Study, Design, Personal):',
                defaultValue: '',
                onConfirm: (val) => addPage(val)
              })
            }
            sx={(theme) => ({
              height: 36,
              bgcolor: theme.md3.surfaceContainerLow,
              color: 'text.primary',
              border: `1px solid ${theme.md3.outlineVariant}`,
              '&:hover': { bgcolor: theme.md3.surfaceContainerHigh }
            })}
          >
            Page
          </Button>
        </Box>

        <Button
          size="small"
          startIcon={<AddRoundedIcon />}
          onClick={() =>
            openPrompt({
              title: 'New Visual Board',
              message: 'Enter board title (e.g. Reading List, AI Tools):',
              defaultValue: '',
              onConfirm: (val) => addBoard(val)
            })
          }
          sx={(theme) => ({
            height: 36,
            bgcolor: theme.md3.primaryContainer,
            color: theme.md3.onPrimaryContainer,
            '&:hover': { opacity: 0.9 }
          })}
        >
          New Board
        </Button>
      </Box>

      {/* Expressive Pixel Bento Boards Grid */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 2,
          width: '100%'
        }}
      >
        {activePage.boards.map((board) => (
          <Card
            key={board.id}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverBoardId(board.id);
            }}
            onDragLeave={() => setDragOverBoardId(null)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOverBoardId(null);
              if (dragItem) {
                moveBookmark(dragItem.linkId, dragItem.fromBoardId, board.id, null);
                setDragItem(null);
              }
            }}
            sx={{
              p: 2,
              borderRadius: '28px',
              display: 'flex',
              flexDirection: 'column',
              gap: 1.5,
              borderColor: dragOverBoardId === board.id ? 'primary.main' : undefined
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, px: 0.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                <Typography sx={{ fontWeight: 700 }} variant="subtitle2" noWrap>
                  {board.title}
                </Typography>
                <Chip
                  label={board.links.length}
                  size="small"
                  sx={(theme) => ({
                    height: 22,
                    fontSize: 11,
                    fontWeight: 700,
                    bgcolor: theme.md3.secondaryContainer,
                    color: theme.md3.onSecondaryContainer
                  })}
                />
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
                <Tooltip title={`Add Link to ${board.title}`}>
                  <IconButton size="small" onClick={() => openAddLinkModal(board.id)}>
                    <AddRoundedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Rename Board">
                  <IconButton
                    size="small"
                    onClick={() =>
                      openPrompt({
                        title: 'Rename Board',
                        message: 'Update board title:',
                        defaultValue: board.title,
                        onConfirm: (val) => renameBoard(board.id, val)
                      })
                    }
                  >
                    <EditRoundedIcon sx={{ fontSize: 15 }} />
                  </IconButton>
                </Tooltip>
                {activePage.boards.length > 1 && (
                  <Tooltip title="Delete Board">
                    <IconButton size="small" onClick={() => deleteBoard(board.id)}>
                      <DeleteOutlineRoundedIcon sx={{ fontSize: 15 }} />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            </Box>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 0.85,
                minHeight: 40,
                filter: privacyBlur ? 'blur(8px)' : 'none',
                transition: 'filter 0.2s ease',
                '&:hover': privacyBlur ? { filter: 'blur(2px)' } : undefined
              }}
            >
              {board.links.map((link) => (
                <Box
                  key={link.id}
                  component="a"
                  href={link.url}
                  target={settings.openLinksNewTab ? '_blank' : undefined}
                  rel={settings.openLinksNewTab ? 'noopener noreferrer' : undefined}
                  draggable
                  onDragStart={() => setDragItem({ linkId: link.id, fromBoardId: board.id })}
                  onDragEnd={() => setDragItem(null)}
                  onDragOver={(e: React.DragEvent) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onDrop={(e: React.DragEvent) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDragOverBoardId(null);
                    if (dragItem && dragItem.linkId !== link.id) {
                      moveBookmark(dragItem.linkId, dragItem.fromBoardId, board.id, link.id);
                      setDragItem(null);
                    }
                  }}
                  sx={(theme) => ({
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    px: compactMode ? 1.15 : 1.5,
                    py: compactMode ? 0.65 : 1,
                    borderRadius: '18px',
                    textDecoration: 'none',
                    color: 'text.primary',
                    bgcolor: theme.md3.surfaceContainer,
                    transition: 'transform 0.18s cubic-bezier(0.2, 0, 0, 1), background-color 0.18s ease',
                    '&:hover': {
                      bgcolor: theme.md3.surfaceContainerHigh,
                      transform: 'translateY(-1px)',
                      '& .link-del': { opacity: 1 }
                    }
                  })}
                >
                  <FaviconThumb
                    url={link.url}
                    title={link.title}
                    shape={settings.shortcutShape}
                    compact={compactMode}
                  />
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography sx={{ fontWeight: 600, display: 'block', fontSize: '0.84rem' }} variant="caption" noWrap>
                      {link.title}
                    </Typography>
                    {!compactMode && (
                      <Typography sx={{ display: 'block', fontSize: '0.7rem' }} variant="caption" color="text.secondary" noWrap>
                        {getDomainLabel(link.url)}
                      </Typography>
                    )}
                  </Box>
                  <IconButton
                    size="small"
                    className="link-del"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      removeBookmark(board.id, link.id);
                    }}
                    sx={{ opacity: 0, transition: 'opacity 0.15s ease', p: 0.45 }}
                  >
                    <CloseRoundedIcon sx={{ fontSize: 15 }} />
                  </IconButton>
                </Box>
              ))}
            </Box>
          </Card>
        ))}
      </Box>
    </Box>
  );
};
