import React from 'react';
import { Divider, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import AddLinkRoundedIcon from '@mui/icons-material/AddLinkRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import CreateNewFolderOutlinedIcon from '@mui/icons-material/CreateNewFolderOutlined';
import LayersRoundedIcon from '@mui/icons-material/LayersRounded';
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import BlurOnRoundedIcon from '@mui/icons-material/BlurOnRounded';
import ViewSidebarRoundedIcon from '@mui/icons-material/ViewSidebarRounded';
import WallpaperRoundedIcon from '@mui/icons-material/WallpaperRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import { useApp } from '../context/AppContext';
import { useNotify } from '../context/NotificationContext';
import type { ClockStyle } from '../theme/tokens';

const CLOCK_CYCLE: ClockStyle[] = [
  'minimal',
  'capsule',
  'digital',
  'editorial',
  'bento',
  'stacked',
  'outline',
  'analog',
  'ring'
];

export interface ContextMenuState {
  mouseX: number;
  mouseY: number;
  kind: 'canvas' | 'clock' | 'board' | 'board-link' | 'quick-link';
  boardId?: string;
  linkId?: string;
}

interface ContextMenuProps {
  state: ContextMenuState | null;
  onClose: () => void;
}

export const CustomContextMenu: React.FC<ContextMenuProps> = ({ state, onClose }) => {
  const {
    settings,
    updateSettings,
    pages,
    activePageId,
    quickDockLinks,
    addPage,
    addBoard,
    renameBoard,
    deleteBoard,
    removeBookmark,
    addQuickDockLink,
    removeQuickDockLink,
    togglePrivacyBlur,
    openAddLinkModal,
    openSettingsTab,
    openPrompt
  } = useApp();
  const { notify } = useNotify();

  if (!state) return null;

  const activePage = pages.find((p) => p.id === activePageId) || pages[0];
  const board = state.boardId ? activePage?.boards.find((b) => b.id === state.boardId) : undefined;
  const boardLink = state.linkId && board ? board.links.find((l) => l.id === state.linkId) : undefined;
  const quickLink = state.linkId ? quickDockLinks.find((l) => l.id === state.linkId) : undefined;
  const targetLink = state.kind === 'board-link' ? boardLink : state.kind === 'quick-link' ? quickLink : undefined;

  const closeAnd = (fn: () => void) => () => {
    onClose();
    fn();
  };

  return (
    <Menu
      open={Boolean(state)}
      onClose={onClose}
      anchorReference="anchorPosition"
      anchorPosition={{ top: state.mouseY, left: state.mouseX }}
      slotProps={{
        paper: {
          sx: { minWidth: 220, py: 0.75, px: 0.5 }
        }
      }}
    >
      {/* Bookmark / Quick Link Contextual Options */}
      {targetLink && (
        <>
          <MenuItem
            onClick={closeAnd(() => window.open(targetLink.url, '_blank', 'noopener,noreferrer'))}
            sx={{ borderRadius: '12px' }}
          >
            <ListItemIcon><OpenInNewRoundedIcon fontSize="small" /></ListItemIcon>
            <ListItemText primary="Open in New Tab" />
          </MenuItem>
          <MenuItem
            onClick={closeAnd(() => {
              navigator.clipboard?.writeText(targetLink.url).catch(() => {});
              notify({ title: 'URL Copied', message: targetLink.url, type: 'success', recordHistory: false, duration: 2000 });
            })}
            sx={{ borderRadius: '12px' }}
          >
            <ListItemIcon><ContentCopyRoundedIcon fontSize="small" /></ListItemIcon>
            <ListItemText primary="Copy Link URL" />
          </MenuItem>
          {state.kind === 'board-link' && (
            <MenuItem
              onClick={closeAnd(() => addQuickDockLink(targetLink.title, targetLink.url))}
              sx={{ borderRadius: '12px' }}
            >
              <ListItemIcon><PushPinOutlinedIcon fontSize="small" /></ListItemIcon>
              <ListItemText primary="Pin to Quick Row" />
            </MenuItem>
          )}
          <MenuItem
            onClick={closeAnd(() => {
              if (state.kind === 'quick-link') removeQuickDockLink(targetLink.id);
              else if (board) removeBookmark(board.id, targetLink.id);
            })}
            sx={{ borderRadius: '12px', color: 'error.main' }}
          >
            <ListItemIcon sx={{ color: 'inherit' }}><DeleteOutlineRoundedIcon fontSize="small" /></ListItemIcon>
            <ListItemText primary="Remove Bookmark" />
          </MenuItem>
        </>
      )}

      {/* Board Card Contextual Options */}
      {state.kind === 'board' && board && (
        <>
          <MenuItem onClick={closeAnd(() => openAddLinkModal(board.id))} sx={{ borderRadius: '12px' }}>
            <ListItemIcon><AddLinkRoundedIcon fontSize="small" /></ListItemIcon>
            <ListItemText primary={`Add Link to "${board.title}"`} />
          </MenuItem>
          <MenuItem
            onClick={closeAnd(() =>
              openPrompt({
                title: 'Rename Board',
                message: 'Update board title:',
                defaultValue: board.title,
                onConfirm: (val) => renameBoard(board.id, val)
              })
            )}
            sx={{ borderRadius: '12px' }}
          >
            <ListItemIcon><EditRoundedIcon fontSize="small" /></ListItemIcon>
            <ListItemText primary="Rename Board" />
          </MenuItem>
          {activePage && activePage.boards.length > 1 && (
            <MenuItem onClick={closeAnd(() => deleteBoard(board.id))} sx={{ borderRadius: '12px', color: 'error.main' }}>
              <ListItemIcon sx={{ color: 'inherit' }}><DeleteOutlineRoundedIcon fontSize="small" /></ListItemIcon>
              <ListItemText primary="Delete Board" />
            </MenuItem>
          )}
        </>
      )}

      {/* Clock Contextual Options */}
      {state.kind === 'clock' && (
        <>
          <MenuItem
            onClick={closeAnd(() => {
              const curIdx = CLOCK_CYCLE.indexOf(settings.clockStyle);
              const next = CLOCK_CYCLE[(curIdx + 1) % CLOCK_CYCLE.length];
              updateSettings({ clockStyle: next });
            })}
            sx={{ borderRadius: '12px' }}
          >
            <ListItemIcon><ScheduleRoundedIcon fontSize="small" /></ListItemIcon>
            <ListItemText primary="Next Watch Style" />
          </MenuItem>
          <MenuItem
            onClick={closeAnd(() => updateSettings({ timeFormat: settings.timeFormat === '12' ? '24' : '12' }))}
            sx={{ borderRadius: '12px' }}
          >
            <ListItemIcon><EditRoundedIcon fontSize="small" /></ListItemIcon>
            <ListItemText primary={`Switch to ${settings.timeFormat === '12' ? '24-Hour' : '12-Hour'} Clock`} />
          </MenuItem>
          <MenuItem onClick={closeAnd(() => openSettingsTab(2))} sx={{ borderRadius: '12px' }}>
            <ListItemIcon><SettingsRoundedIcon fontSize="small" /></ListItemIcon>
            <ListItemText primary="Customize Watch & Color" />
          </MenuItem>
        </>
      )}

      {/* Empty Canvas / General Actions */}
      {state.kind === 'canvas' && (
        <>
          <MenuItem onClick={closeAnd(() => openAddLinkModal('quick_dock'))} sx={{ borderRadius: '12px' }}>
            <ListItemIcon><AddLinkRoundedIcon fontSize="small" /></ListItemIcon>
            <ListItemText primary="Add Quick Shortcut" />
          </MenuItem>
          <MenuItem
            onClick={closeAnd(() =>
              openPrompt({
                title: 'New Visual Board',
                message: 'Enter board title:',
                defaultValue: '',
                onConfirm: (val) => addBoard(val)
              })
            )}
            sx={{ borderRadius: '12px' }}
          >
            <ListItemIcon><CreateNewFolderOutlinedIcon fontSize="small" /></ListItemIcon>
            <ListItemText primary="New Visual Board" />
          </MenuItem>
          <MenuItem
            onClick={closeAnd(() =>
              openPrompt({
                title: 'New Workspace Page',
                message: 'Enter page name:',
                defaultValue: '',
                onConfirm: (val) => addPage(val)
              })
            )}
            sx={{ borderRadius: '12px' }}
          >
            <ListItemIcon><LayersRoundedIcon fontSize="small" /></ListItemIcon>
            <ListItemText primary="New Workspace Page" />
          </MenuItem>
          <Divider sx={{ my: 0.5 }} />
          <MenuItem onClick={closeAnd(togglePrivacyBlur)} sx={{ borderRadius: '12px' }}>
            <ListItemIcon><VisibilityOffRoundedIcon fontSize="small" /></ListItemIcon>
            <ListItemText primary="Toggle Privacy Blur" />
          </MenuItem>
          <MenuItem
            onClick={closeAnd(() => updateSettings({ enableUiBlur: !settings.enableUiBlur }))}
            sx={{ borderRadius: '12px' }}
          >
            <ListItemIcon><BlurOnRoundedIcon fontSize="small" /></ListItemIcon>
            <ListItemText primary={settings.enableUiBlur ? 'Disable UI Blur' : 'Enable UI Blur'} />
          </MenuItem>
          <MenuItem
            onClick={closeAnd(() => updateSettings({ showSidebar: !settings.showSidebar }))}
            sx={{ borderRadius: '12px' }}
          >
            <ListItemIcon><ViewSidebarRoundedIcon fontSize="small" /></ListItemIcon>
            <ListItemText primary={settings.showSidebar ? 'Hide Sidebar' : 'Show Sidebar'} />
          </MenuItem>
          <Divider sx={{ my: 0.5 }} />
          <MenuItem onClick={closeAnd(() => openSettingsTab(1))} sx={{ borderRadius: '12px' }}>
            <ListItemIcon><WallpaperRoundedIcon fontSize="small" /></ListItemIcon>
            <ListItemText primary="Change Wallpaper" />
          </MenuItem>
          <MenuItem onClick={closeAnd(() => openSettingsTab(0))} sx={{ borderRadius: '12px' }}>
            <ListItemIcon><SettingsRoundedIcon fontSize="small" /></ListItemIcon>
            <ListItemText primary="Open Settings" />
          </MenuItem>
        </>
      )}
    </Menu>
  );
};
