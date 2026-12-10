import React, { useState } from 'react';
import { Box, Button, Chip, IconButton, Stack, TextField, Tooltip, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { useApp } from '../../context/AppContext';
import { M3SectionTitle, ToggleSettingRow } from './SettingsShared';

export const PagesBoardsSection: React.FC = () => {
  const {
    settings,
    updateSettings,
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
    openAddLinkModal,
    openPrompt
  } = useApp();

  const [newPageName, setNewPageName] = useState('');
  const [newBoardName, setNewBoardName] = useState('');

  const activePage = pages.find((p) => p.id === activePageId) || pages[0];

  return (
    <Stack spacing={3}>
      {/* Quick Visibility Toggles */}
      <Box>
        <M3SectionTitle>Display Options</M3SectionTitle>
        <Stack spacing={1.25}>
          <ToggleSettingRow
            title="Show Visual Boards"
            description="Display organized visual bookmark boards on main dashboard"
            checked={settings.showShortcuts}
            onChange={(checked) => updateSettings({ showShortcuts: checked })}
          />
          <ToggleSettingRow
            title="Show Workspace Pages Bar"
            description="Show or hide named workspace page tabs above the boards"
            checked={settings.showPagesBar}
            onChange={(checked) => updateSettings({ showPagesBar: checked })}
          />
          <ToggleSettingRow
            title="Show Quick Shortcuts Row (Below Search)"
            description="Display pinned speed-dial shortcuts right under the Search Bar"
            checked={settings.showQuickDock}
            onChange={(checked) => updateSettings({ showQuickDock: checked })}
          />
          <ToggleSettingRow
            title="Show Shortcut Labels"
            description="Show or hide text names under shortcuts & board bookmarks"
            checked={settings.showShortcutNames}
            onChange={(checked) => updateSettings({ showShortcutNames: checked })}
          />
        </Stack>
      </Box>

      {/* Pages Manager */}
      <Box>
        <M3SectionTitle>Workspace Pages ({pages.length})</M3SectionTitle>
        <Box sx={(theme) => ({ p: 2, borderRadius: '22px', bgcolor: theme.md3.surfaceContainer, display: 'flex', flexDirection: 'column', gap: 1.5 })}>
          <Stack direction="row" spacing={1}>
            <TextField
              size="small"
              fullWidth
              placeholder="New page name (e.g. Study, Design)..."
              value={newPageName}
              onChange={(e) => setNewPageName(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '18px' } }}
            />
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              sx={{ flexShrink: 0 }}
              onClick={() => {
                if (!newPageName.trim()) return;
                addPage(newPageName.trim());
                setNewPageName('');
              }}
            >
              Add Page
            </Button>
          </Stack>

          <Stack spacing={1}>
            {pages.map((page) => {
              const selected = page.id === activePage?.id;
              return (
                <Box
                  key={page.id}
                  onClick={() => setActivePageId(page.id)}
                  sx={(theme) => ({
                    px: 1.75,
                    py: 1,
                    borderRadius: '18px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    bgcolor: selected ? theme.md3.secondaryContainer : theme.md3.surfaceContainerHigh,
                    color: selected ? theme.md3.onSecondaryContainer : 'text.primary'
                  })}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {selected && <CheckRoundedIcon fontSize="small" />}
                    <Typography sx={{ fontWeight: 700 }} variant="body2">
                      {page.name}
                    </Typography>
                    <Chip label={`${page.boards.length} boards`} size="small" sx={{ height: 20, fontSize: 10.5 }} />
                  </Box>
                  <Box sx={{ display: 'flex', gap: 0.5 }} onClick={(e) => e.stopPropagation()}>
                    <Tooltip title="Rename Page">
                      <IconButton
                        size="small"
                        onClick={() =>
                          openPrompt({
                            title: 'Rename Page',
                            message: 'Enter new page name:',
                            defaultValue: page.name,
                            onConfirm: (val) => renamePage(page.id, val)
                          })
                        }
                      >
                        <EditRoundedIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                    {pages.length > 1 && (
                      <Tooltip title="Delete Page">
                        <IconButton
                          size="small"
                          onClick={() =>
                            openPrompt({
                              title: 'Delete Page',
                              message: `Remove "${page.name}" and all its boards?`,
                              defaultValue: '',
                              isConfirm: true,
                              isDanger: true,
                              onConfirm: () => deletePage(page.id)
                            })
                          }
                        >
                          <DeleteOutlineRoundedIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Box>
                </Box>
              );
            })}
          </Stack>
        </Box>
      </Box>

      {/* Boards inside Active Page */}
      {activePage && (
        <Box>
          <M3SectionTitle>Boards on &ldquo;{activePage.name}&rdquo;</M3SectionTitle>
          <Box sx={(theme) => ({ p: 2, borderRadius: '22px', bgcolor: theme.md3.surfaceContainer, display: 'flex', flexDirection: 'column', gap: 1.5 })}>
            <Stack direction="row" spacing={1}>
              <TextField
                size="small"
                fullWidth
                placeholder={`Add board to ${activePage.name}...`}
                value={newBoardName}
                onChange={(e) => setNewBoardName(e.target.value)}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '18px' } }}
              />
              <Button
                variant="contained"
                startIcon={<AddRoundedIcon />}
                sx={{ flexShrink: 0 }}
                onClick={() => {
                  if (!newBoardName.trim()) return;
                  addBoard(newBoardName.trim());
                  setNewBoardName('');
                }}
              >
                Add Board
              </Button>
            </Stack>

            <Stack spacing={1.25}>
              {activePage.boards.map((board) => (
                <Box
                  key={board.id}
                  sx={(theme) => ({
                    p: 1.5,
                    borderRadius: '18px',
                    bgcolor: theme.md3.surfaceContainerHigh
                  })}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: board.links.length ? 1 : 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography sx={{ fontWeight: 700 }} variant="body2">
                        {board.title}
                      </Typography>
                      <Chip label={`${board.links.length} links`} size="small" sx={{ height: 20, fontSize: 10.5 }} />
                    </Box>
                    <Box sx={{ display: 'flex', gap: 0.25 }}>
                      <Tooltip title="Add Link">
                        <IconButton size="small" onClick={() => openAddLinkModal(board.id)}>
                          <AddRoundedIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Rename Board">
                        <IconButton
                          size="small"
                          onClick={() =>
                            openPrompt({
                              title: 'Rename Board',
                              message: 'Enter new board title:',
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

                  {board.links.length > 0 && (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.6 }}>
                      {board.links.map((link) => (
                        <Chip
                          key={link.id}
                          label={link.title}
                          size="small"
                          onDelete={() => removeBookmark(board.id, link.id)}
                          deleteIcon={<CloseRoundedIcon sx={{ fontSize: 13 }} />}
                          sx={(theme) => ({
                            bgcolor: theme.md3.surfaceContainer,
                            fontSize: '0.72rem'
                          })}
                        />
                      ))}
                    </Box>
                  )}
                </Box>
              ))}
            </Stack>
          </Box>
        </Box>
      )}
    </Stack>
  );
};
