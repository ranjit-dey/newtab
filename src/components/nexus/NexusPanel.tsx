import React, { useState } from 'react';
import {
  Badge,
  Box,
  IconButton,
  Paper,
  Tab,
  Tabs,
  Tooltip,
  Typography
} from '@mui/material';
import PeopleOutlineRoundedIcon from '@mui/icons-material/PeopleOutlineRounded';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import MusicNoteRoundedIcon from '@mui/icons-material/MusicNoteRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import { useApp, type NexusTabKey } from '../../context/AppContext';
import { PulsePane } from './PulsePane';
import { FocusPane } from './FocusPane';
import { TasksPane } from './TasksPane';
import { NotesPane } from './NotesPane';
import { SoundsPane } from './SoundsPane';

export const NexusPanel: React.FC = () => {
  const { settings, deckOpen, setDeckOpen, activeNexusTab, setActiveNexusTab } = useApp();
  const [peerCount, setPeerCount] = useState(0);
  const [taskCount, setTaskCount] = useState(0);

  if (!settings.showLocalFriend || !deckOpen) return null;

  return (
    <Paper
      component="aside"
      sx={(theme) => ({
        position: { xs: 'static', md: 'fixed' },
        top: 76,
        right: 24,
        width: { xs: '100%', md: 380 },
        maxHeight: { xs: 'none', md: 'calc(100vh - 100px)' },
        display: 'flex',
        flexDirection: 'column',
        borderRadius: '28px',
        overflow: 'hidden',
        zIndex: 20,
        bgcolor: theme.md3.surfaceContainerLow,
        boxShadow: '0 20px 52px rgba(0, 0, 0, 0.28)'
      })}
    >
      {/* Header */}
      <Box sx={(theme) => ({ px: 2, pt: 1.75, pb: 1.25, borderBottom: 1, borderColor: theme.md3.outlineVariant })}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.25, px: 0.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={(theme) => ({
                width: 28,
                height: 28,
                borderRadius: '50%',
                bgcolor: theme.md3.primaryContainer,
                color: theme.md3.onPrimaryContainer,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              })}
            >
              <DashboardRoundedIcon sx={{ fontSize: 16 }} />
            </Box>
            <Typography sx={{ fontWeight: 700 }} variant="subtitle2">
              Nexus
            </Typography>
          </Box>
          <Tooltip title="Collapse Nexus">
            <IconButton size="small" onClick={() => setDeckOpen(false)}>
              <ChevronRightRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>

        <Tabs
          value={activeNexusTab}
          onChange={(_, v) => setActiveNexusTab(v as NexusTabKey)}
          variant="fullWidth"
          sx={(theme) => ({
            minHeight: 48,
            p: 0.5,
            borderRadius: '20px',
            bgcolor: theme.md3.surfaceContainer,
            '& .MuiTabs-indicator': { display: 'none' },
            '& .MuiTab-root': {
              borderRadius: '16px',
              minHeight: 42,
              transition: 'background-color 0.16s ease'
            },
            '& .Mui-selected': {
              bgcolor: `${theme.md3.secondaryContainer} !important`,
              color: `${theme.md3.onSecondaryContainer} !important`
            }
          })}
        >
          <Tab
            value="pulse"
            sx={{ minWidth: 0, px: 0.5, py: 0.5, fontSize: 10.5 }}
            icon={
              <Badge badgeContent={peerCount} color="success" max={9}>
                <PeopleOutlineRoundedIcon sx={{ fontSize: 17 }} />
              </Badge>
            }
            label="Pulse"
          />
          <Tab
            value="focus"
            sx={{ minWidth: 0, px: 0.5, py: 0.5, fontSize: 10.5 }}
            icon={<TimerOutlinedIcon sx={{ fontSize: 17 }} />}
            label="Focus"
          />
          <Tab
            value="todos"
            sx={{ minWidth: 0, px: 0.5, py: 0.5, fontSize: 10.5 }}
            icon={
              <Badge badgeContent={taskCount} color="primary" max={99}>
                <CheckCircleOutlineRoundedIcon sx={{ fontSize: 17 }} />
              </Badge>
            }
            label="Tasks"
          />
          <Tab
            value="notes"
            sx={{ minWidth: 0, px: 0.5, py: 0.5, fontSize: 10.5 }}
            icon={<DescriptionOutlinedIcon sx={{ fontSize: 17 }} />}
            label="Notes"
          />
          <Tab
            value="sounds"
            sx={{ minWidth: 0, px: 0.5, py: 0.5, fontSize: 10.5 }}
            icon={<MusicNoteRoundedIcon sx={{ fontSize: 17 }} />}
            label="Sounds"
          />
        </Tabs>
      </Box>

      {/* Active Pane Body */}
      <Box sx={{ p: 2, overflowY: 'auto', flex: 1 }}>
        {activeNexusTab === 'pulse' && <PulsePane onPeerCountChange={setPeerCount} />}
        {activeNexusTab === 'focus' && <FocusPane />}
        {activeNexusTab === 'todos' && <TasksPane onActiveCountChange={setTaskCount} />}
        {activeNexusTab === 'notes' && <NotesPane />}
        {activeNexusTab === 'sounds' && <SoundsPane />}
      </Box>
    </Paper>
  );
};
