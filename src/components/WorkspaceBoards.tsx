import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  Chip,
  Collapse,
  IconButton,
  Tooltip,
  Typography
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { useApp } from '../context/AppContext';
import { FaviconThumb } from './FaviconThumb';

function getDomainLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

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

  const activePage = pages.find((p) => p.id === activePageId) || pages[0];
  if (!activePage) return null;

  return (
    <Collapse in={settings.showShortcuts} timeout={260} unmountOnExit sx={{ width: '100%' }}>
      <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2.25 }}>
        {/* M3 Expressive Connected Page Selector + Action Pill */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: settings.showPagesBar ? 'space-between' : 'flex-end',
            flexWrap: 'wrap',
            gap: 1.25
          }}
        >
          {settings.showPagesBar && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: '3px', maxWidth: '100%', overflowX: 'auto' }}>
            {pages.map((p, idx) => {
              const selected = p.id === activePage.id;
              const isFirst = idx === 0;
              const isLast = idx === pages.length - 1;
              const radius = selected
                ? '999px'
                : isFirst && isLast
                  ? '999px'
                  : isFirst
                    ? '24px 8px 8px 24px'
                    : isLast
                      ? '8px 24px 24px 8px'
                      : '8px';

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
                    height: 40,
                    px: 2,
                    borderRadius: radius,
                    cursor: 'pointer',
                    userSelect: 'none',
                    bgcolor: selected ? theme.md3.secondaryContainer : theme.md3.surfaceContainerLow,
                    color: selected ? theme.md3.onSecondaryContainer : 'text.secondary',
                    fontWeight: selected ? 700 : 600,
                    fontSize: '0.84rem',
                    transition: 'all 0.18s cubic-bezier(0.2, 0, 0, 1)',
                    '&:hover': {
                      bgcolor: selected ? theme.md3.secondaryContainer : theme.md3.surfaceContainerHigh,
                      color: 'text.primary'
                    }
                  })}
                >
                  {selected && <CheckRoundedIcon sx={{ fontSize: 15 }} />}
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
          </Box>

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
              height: 40,
              bgcolor: theme.md3.surfaceContainerLow,
              color: 'text.primary',
              '&:hover': { bgcolor: theme.md3.surfaceContainerHigh }
            })}
          >
            Page
          </Button>
          </Box>
          )}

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
            height: 40,
            px: 2.25,
            bgcolor: theme.md3.primaryContainer,
            color: theme.md3.onPrimaryContainer,
            '&:hover': { opacity: 0.92 }
          })}
        >
          New Board
        </Button>
      </Box>

      {/* M3 Tonal Cards Grid */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          gap: 2.25,
          width: '100%'
        }}
      >
        {activePage.boards.map((board) => (
          <Card
            key={board.id}
            data-ctx="board"
            data-board-id={board.id}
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
              p: 2.25,
              borderRadius: '28px',
              display: 'flex',
              flexDirection: 'column',
              gap: 1.5,
              outline: dragOverBoardId === board.id ? '2px solid' : 'none',
              outlineColor: 'primary.main'
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, px: 0.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                <Typography sx={{ fontWeight: 700, fontSize: '0.95rem' }} variant="subtitle2" noWrap>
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
                flexDirection: settings.showShortcutNames ? 'column' : 'row',
                flexWrap: settings.showShortcutNames ? 'nowrap' : 'wrap',
                gap: 0.85,
                minHeight: 40,
                filter: privacyBlur ? 'blur(8px)' : 'none',
                transition: 'filter 0.2s ease',
                '&:hover': privacyBlur ? { filter: 'blur(2px)' } : undefined
              }}
            >
              {board.links.map((link) => (
                <Tooltip key={link.id} title={settings.showShortcutNames ? '' : link.title} disableHoverListener={settings.showShortcutNames}>
                  <Box
                    data-ctx="board-link"
                    data-board-id={board.id}
                    data-link-id={link.id}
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
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      gap: settings.showShortcutNames ? 1.5 : 0,
                      px: settings.showShortcutNames ? (compactMode ? 1.25 : 1.5) : 1.1,
                      py: settings.showShortcutNames ? (compactMode ? 0.65 : 1.05) : 1.1,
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
                    {settings.showShortcutNames && (
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography sx={{ fontWeight: 600, display: 'block', fontSize: '0.85rem' }} variant="caption" noWrap>
                          {link.title}
                        </Typography>
                        {!compactMode && (
                          <Typography sx={{ display: 'block', fontSize: '0.7rem' }} variant="caption" color="text.secondary" noWrap>
                            {getDomainLabel(link.url)}
                          </Typography>
                        )}
                      </Box>
                    )}
                    <IconButton
                      size="small"
                      className="link-del"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        removeBookmark(board.id, link.id);
                      }}
                      sx={{
                        ...(settings.showShortcutNames ? {} : { position: 'absolute', top: -4, right: -4 }),
                        opacity: 0,
                        transition: 'opacity 0.15s ease',
                        p: 0.35
                      }}
                    >
                      <CloseRoundedIcon sx={{ fontSize: 13 }} />
                    </IconButton>
                  </Box>
                </Tooltip>
              ))}
            </Box>
          </Card>
        ))}
      </Box>
      </Box>
    </Collapse>
  );
};
