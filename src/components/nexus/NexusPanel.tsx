import React, { useState } from 'react';
import { Badge, Box, IconButton, Paper, Tooltip, Typography } from '@mui/material';
import PeopleOutlineRoundedIcon from '@mui/icons-material/PeopleOutlineRounded';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import MusicNoteRoundedIcon from '@mui/icons-material/MusicNoteRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { useApp, type NexusTabKey } from '../../context/AppContext';
import { PulsePane } from './PulsePane';
import { FocusPane } from './FocusPane';
import { TasksPane } from './TasksPane';
import { NotesPane } from './NotesPane';
import { SoundsPane } from './SoundsPane';

const SHEET_META: Record<NexusTabKey, { title: string; subtitle: string; icon: React.ReactNode }> = {
  pulse: {
    title: 'Pulse',
    subtitle: 'Local peer discovery & instant chat',
    icon: <PeopleOutlineRoundedIcon sx={{ fontSize: 18 }} />
  },
  focus: {
    title: 'Focus Timer',
    subtitle: 'Deep work cycles & chimes',
    icon: <TimerOutlinedIcon sx={{ fontSize: 18 }} />
  },
  todos: {
    title: 'Tasks & Habits',
    subtitle: 'Daily priority & streak tracking',
    icon: <CheckCircleOutlineRoundedIcon sx={{ fontSize: 18 }} />
  },
  notes: {
    title: 'Quick Notes',
    subtitle: 'Autosaving scratchpad',
    icon: <DescriptionOutlinedIcon sx={{ fontSize: 18 }} />
  },
  sounds: {
    title: 'Soundscapes',
    subtitle: 'Ambient Web Audio mixer',
    icon: <MusicNoteRoundedIcon sx={{ fontSize: 18 }} />
  }
};

export const NexusPanel: React.FC = () => {
  const { settings, deckOpen, setDeckOpen, activeNexusTab } = useApp();
  const [peerCount, setPeerCount] = useState(0);
  const [taskCount, setTaskCount] = useState(0);

  if (!settings.showLocalFriend || !deckOpen) return null;

  const meta = SHEET_META[activeNexusTab] || SHEET_META.pulse;
  const activeCount = activeNexusTab === 'pulse' ? peerCount : activeNexusTab === 'todos' ? taskCount : 0;

  return (
    <Paper
      component="aside"
      sx={(theme) => ({
        position: { xs: 'static', md: 'fixed' },
        top: 76,
        right: { xs: 0, md: 104 },
        width: { xs: '100%', md: 380 },
        maxHeight: { xs: 'none', md: 'calc(100vh - 100px)' },
        display: 'flex',
        flexDirection: 'column',
        borderRadius: '28px',
        overflow: 'hidden',
        zIndex: 20,
        bgcolor: theme.md3.surfaceContainerLow,
        border: 'none',
        boxShadow: '0 20px 52px rgba(0, 0, 0, 0.24)'
      })}
    >
      {/* M3 Side Sheet Header */}
      <Box
        sx={{
          px: 2.5,
          pt: 2.25,
          pb: 1.25,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
          <Badge badgeContent={activeCount} color="primary" max={99}>
            <Box
              sx={(theme) => ({
                width: 36,
                height: 36,
                borderRadius: '50%',
                bgcolor: theme.md3.primaryContainer,
                color: theme.md3.onPrimaryContainer,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              })}
            >
              {meta.icon}
            </Box>
          </Badge>
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontWeight: 700, lineHeight: 1.2 }} variant="subtitle1" noWrap>
              {meta.title}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
              {meta.subtitle}
            </Typography>
          </Box>
        </Box>

        <Tooltip title="Close panel">
          <IconButton
            size="small"
            onClick={() => setDeckOpen(false)}
            sx={(theme) => ({
              bgcolor: theme.md3.surfaceContainerHigh,
              '&:hover': { bgcolor: theme.md3.secondaryContainer }
            })}
          >
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Active Tool Content */}
      <Box sx={{ px: 2.25, pb: 2.5, pt: 0.75, overflowY: 'auto', flex: 1 }}>
        {activeNexusTab === 'pulse' && <PulsePane onPeerCountChange={setPeerCount} />}
        {activeNexusTab === 'focus' && <FocusPane />}
        {activeNexusTab === 'todos' && <TasksPane onActiveCountChange={setTaskCount} />}
        {activeNexusTab === 'notes' && <NotesPane />}
        {activeNexusTab === 'sounds' && <SoundsPane />}
      </Box>
    </Paper>
  );
};
