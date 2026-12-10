import React, { useEffect, useRef, useState } from 'react';
import { Box, Button, Chip, InputBase, Typography } from '@mui/material';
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
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Chip
          label={`${notes.length} note${notes.length === 1 ? '' : 's'}`}
          size="small"
          sx={(theme) => ({ bgcolor: theme.md3.surfaceContainerHigh })}
        />
        <Button
          size="small"
          startIcon={<AddRoundedIcon />}
          onClick={createNote}
          sx={(theme) => ({
            bgcolor: theme.md3.primaryContainer,
            color: theme.md3.onPrimaryContainer
          })}
        >
          New Note
        </Button>
      </Box>

      {/* M3 Scrollable Note Selector Pills */}
      <Box sx={{ display: 'flex', gap: 0.75, overflowX: 'auto', pb: 0.25 }}>
        {notes.map((n) => {
          const selected = n.id === active?.id;
          return (
            <Box
              key={n.id}
              onClick={() => {
                setActiveId(n.id);
                StorageService.set({ activeNoteId: n.id });
              }}
              sx={(theme) => ({
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1.5,
                py: 0.6,
                borderRadius: '999px',
                flexShrink: 0,
                cursor: 'pointer',
                fontSize: '0.78rem',
                fontWeight: selected ? 700 : 500,
                bgcolor: selected ? theme.md3.secondaryContainer : theme.md3.surfaceContainer,
                color: selected ? theme.md3.onSecondaryContainer : 'text.secondary'
              })}
            >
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
          );
        })}
      </Box>

      {active && (
        <Box
          sx={(theme) => ({
            display: 'flex',
            flexDirection: 'column',
            gap: 1.25,
            p: 1.75,
            borderRadius: '22px',
            bgcolor: theme.md3.surfaceContainer
          })}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <InputBase
              value={active.title}
              placeholder="Untitled Note"
              onChange={(e) => {
                const next = notes.map((n) => (n.id === active.id ? { ...n, title: e.target.value, updatedAt: Date.now() } : n));
                setNotes(next);
                persist(next, active.id);
              }}
              sx={{ flex: 1, fontWeight: 700, fontSize: 15 }}
            />
            <Chip
              label={saveState}
              size="small"
              color={saveState === 'Saved' ? 'success' : 'warning'}
              sx={{ height: 22, fontSize: 10.5 }}
            />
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
            sx={{ fontSize: 13.5, alignItems: 'flex-start', lineHeight: 1.55 }}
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
                sx={(theme) => ({ bgcolor: theme.md3.surfaceContainerHigh })}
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
