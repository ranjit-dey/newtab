import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  InputBase,
  Tab,
  Tabs,
  Typography
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { StorageService } from '../../services/storage';
import { useNotify } from '../../context/NotificationContext';
import type { NoteItem } from '../../types/app';

export const NotesPane: React.FC = () => {
  const { notify } = useNotify();
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [saveState, setSaveState] = useState<'Saved' | 'Saving...'>('Saved');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    StorageService.get<{ notesList?: NoteItem[]; activeNoteId?: string; quickNotes?: string }>([
      'notesList',
      'activeNoteId',
      'quickNotes'
    ]).then((d) => {
      if (Array.isArray(d.notesList) && d.notesList.length > 0) {
        setNotes(d.notesList);
        setActiveId(d.activeNoteId || d.notesList[0].id);
      } else {
        const seed: NoteItem = {
          id: 'note_' + Date.now(),
          title: 'Quick Thoughts',
          content:
            typeof d.quickNotes === 'string' && d.quickNotes.trim()
              ? d.quickNotes
              : 'Welcome to Notes! Create multiple tabs, rename inline, and everything saves automatically.',
          updatedAt: Date.now()
        };
        setNotes([seed]);
        setActiveId(seed.id);
        StorageService.set({ notesList: [seed], activeNoteId: seed.id });
      }
    });
  }, []);

  const persist = (nextNotes: NoteItem[], nextActive: string) => {
    setSaveState('Saving...');
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(async () => {
      await StorageService.set({ notesList: nextNotes, activeNoteId: nextActive });
      setSaveState('Saved');
    }, 350);
  };

  const active = notes.find((n) => n.id === activeId) || notes[0];

  const createNote = () => {
    const newNote: NoteItem = {
      id: 'note_' + Date.now(),
      title: `Note ${notes.length + 1}`,
      content: '',
      updatedAt: Date.now()
    };
    const next = [newNote, ...notes];
    setNotes(next);
    setActiveId(newNote.id);
    StorageService.set({ notesList: next, activeNoteId: newNote.id });
  };

  const deleteNote = (id: string) => {
    if (notes.length <= 1 && active) {
      const cleared = [{ ...active, title: 'Quick Thoughts', content: '', updatedAt: Date.now() }];
      setNotes(cleared);
      StorageService.set({ notesList: cleared, activeNoteId: cleared[0].id });
      return;
    }
    const next = notes.filter((n) => n.id !== id);
    const nextActive = activeId === id ? next[0]?.id || '' : activeId;
    setNotes(next);
    setActiveId(nextActive);
    StorageService.set({ notesList: next, activeNoteId: nextActive });
  };

  const words = active?.content.trim() ? active.content.trim().split(/\s+/).length : 0;
  const chars = active?.content.length || 0;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Chip label={`${notes.length} note${notes.length === 1 ? '' : 's'}`} size="small" />
        <Button size="small" variant="outlined" startIcon={<AddRoundedIcon />} onClick={createNote}>
          New Note
        </Button>
      </Box>

      <Tabs
        value={active?.id || false}
        onChange={(_, val) => {
          setActiveId(val);
          StorageService.set({ activeNoteId: val });
        }}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ minHeight: 34 }}
      >
        {notes.map((n) => (
          <Tab
            key={n.id}
            value={n.id}
            sx={{ minHeight: 34, py: 0.4, px: 1.25 }}
            label={
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                <span>{n.title || 'Untitled'}</span>
                {notes.length > 1 && (
                  <CloseRoundedIcon
                    sx={{ fontSize: 13, opacity: 0.6 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNote(n.id);
                    }}
                  />
                )}
              </Box>
            }
          />
        ))}
      </Tabs>

      {active && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, p: 1.25, borderRadius: 2, bgcolor: 'action.hover' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, borderBottom: 1, borderColor: 'divider', pb: 0.5 }}>
            <InputBase
              value={active.title}
              placeholder="Untitled Note"
              onChange={(e) => {
                const next = notes.map((n) => (n.id === active.id ? { ...n, title: e.target.value, updatedAt: Date.now() } : n));
                setNotes(next);
                persist(next, active.id);
              }}
              sx={{ flex: 1, fontWeight: 700, fontSize: 14 }}
            />
            <Chip label={saveState} size="small" color={saveState === 'Saved' ? 'success' : 'warning'} sx={{ height: 20, fontSize: 10 }} />
          </Box>

          <InputBase
            multiline
            minRows={8}
            maxRows={12}
            value={active.content}
            placeholder="Start typing your note... Auto-saved instantly."
            onChange={(e) => {
              const next = notes.map((n) => (n.id === active.id ? { ...n, content: e.target.value, updatedAt: Date.now() } : n));
              setNotes(next);
              persist(next, active.id);
            }}
            sx={{ fontSize: 13, alignItems: 'flex-start' }}
          />

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pt: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              {words} words • {chars} chars
            </Typography>
            <Box sx={{ display: 'flex', gap: 0.75 }}>
              <Button
                size="small"
                onClick={() => {
                  navigator.clipboard
                    ?.writeText(`${active.title}\n\n${active.content}`)
                    .then(() => notify({ title: 'Copied Note', type: 'success', recordHistory: false, duration: 1800 }))
                    .catch(() => {});
                }}
              >
                Copy
              </Button>
              <Button size="small" color="error" onClick={() => deleteNote(active.id)}>
                Delete
              </Button>
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
};
