import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Chip,
  IconButton,
  InputBase,
  Paper,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import WbSunnyRoundedIcon from '@mui/icons-material/WbSunnyRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import TrackChangesRoundedIcon from '@mui/icons-material/TrackChangesRounded';
import { StorageService } from '../../services/storage';
import type { HabitItem, TodoItem } from '../../types/app';

const PRIORITIES: { id: 'high' | 'medium' | 'low'; label: string }[] = [
  { id: 'high', label: 'High' },
  { id: 'medium', label: 'Med' },
  { id: 'low', label: 'Low' }
];

export const TasksPane: React.FC<{ onActiveCountChange?: (n: number) => void }> = ({ onActiveCountChange }) => {
  const [section, setSection] = useState<'tasks' | 'habits'>('tasks');
  const [filter, setFilter] = useState<'all' | 'today' | 'active' | 'completed'>('all');
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [habits, setHabits] = useState<HabitItem[]>([]);
  const [input, setInput] = useState('');
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');

  const [dailyFocus, setDailyFocus] = useState('');
  const [dailyDone, setDailyDone] = useState(false);
  const [dailyStreak, setDailyStreak] = useState(0);
  const [dailyEditing, setDailyEditing] = useState(false);

  useEffect(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    StorageService.get<{
      todos?: TodoItem[];
      habits?: HabitItem[];
      habits_last_date?: string;
      dailyFocus_text?: string;
      dailyFocus_completed?: boolean;
      dailyFocus_date?: string;
      dailyFocus_streak?: number;
    }>([
      'todos',
      'habits',
      'habits_last_date',
      'dailyFocus_text',
      'dailyFocus_completed',
      'dailyFocus_date',
      'dailyFocus_streak'
    ]).then((d) => {
      setTodos(
        d.todos || [
          { id: '1', text: 'Plan top 3 daily priorities', done: false, priority: 'high', isToday: true },
          { id: '2', text: 'Drink a glass of water', done: true, priority: 'low', isToday: true }
        ]
      );
      if (Array.isArray(d.habits)) {
        const nextHabits =
          d.habits_last_date !== todayStr
            ? d.habits.map((h) => ({ ...h, streak: h.completedToday ? h.streak : 0, completedToday: false }))
            : d.habits;
        setHabits(nextHabits);
        if (d.habits_last_date !== todayStr) StorageService.set({ habits: nextHabits, habits_last_date: todayStr });
      } else {
        const seed: HabitItem[] = [
          { id: 'h1', title: 'Deep Work (1 hour)', completedToday: false, streak: 3 },
          { id: 'h2', title: 'Hydrate (2L water)', completedToday: true, streak: 5 }
        ];
        setHabits(seed);
        StorageService.set({ habits: seed, habits_last_date: todayStr });
      }

      setDailyStreak(d.dailyFocus_streak || 0);
      if (d.dailyFocus_date === todayStr) {
        setDailyFocus(d.dailyFocus_text || '');
        setDailyDone(!!d.dailyFocus_completed);
      } else {
        setDailyFocus(d.dailyFocus_completed ? '' : d.dailyFocus_text || '');
        setDailyDone(false);
      }
    });
  }, []);

  useEffect(() => {
    onActiveCountChange?.(todos.filter((t) => !t.done).length);
  }, [onActiveCountChange, todos]);

  const saveTodos = (next: TodoItem[]) => {
    setTodos(next);
    StorageService.set({ todos: next });
  };

  const saveHabits = (next: HabitItem[]) => {
    setHabits(next);
    const todayStr = new Date().toISOString().slice(0, 10);
    StorageService.set({ habits: next, habits_last_date: todayStr });
  };

  const handleAdd = () => {
    const clean = input.trim();
    if (!clean) return;
    if (section === 'tasks') {
      saveTodos([{ id: Date.now().toString(), text: clean, done: false, priority, isToday: true }, ...todos]);
    } else {
      saveHabits([...habits, { id: 'h_' + Date.now(), title: clean, completedToday: false, streak: 0 }]);
    }
    setInput('');
  };

  const filteredTodos = todos.filter((t) => {
    if (filter === 'today') return t.isToday && !t.done;
    if (filter === 'active') return !t.done;
    if (filter === 'completed') return t.done;
    return true;
  });

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      {/* Daily Primary Focus */}
      <Box sx={(theme) => ({ p: 1.5, borderRadius: '22px', bgcolor: theme.md3.primaryContainer, color: theme.md3.onPrimaryContainer })}>
        {!dailyFocus || dailyEditing ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TrackChangesRoundedIcon fontSize="small" />
            <InputBase
              autoFocus={dailyEditing}
              defaultValue={dailyFocus}
              placeholder="Today's #1 primary focus... (Enter)"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const val = (e.target as HTMLInputElement).value.trim();
                  if (val) {
                    setDailyFocus(val);
                    setDailyDone(false);
                    setDailyEditing(false);
                    StorageService.set({
                      dailyFocus_text: val,
                      dailyFocus_completed: false,
                      dailyFocus_date: new Date().toISOString().slice(0, 10),
                      dailyFocus_streak: dailyStreak
                    });
                  }
                } else if (e.key === 'Escape') {
                  setDailyEditing(false);
                }
              }}
              sx={{ flex: 1, fontSize: 13, color: 'inherit' }}
            />
          </Box>
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}>
              <Checkbox
                size="small"
                checked={dailyDone}
                onChange={() => {
                  const nextDone = !dailyDone;
                  const nextStreak = nextDone ? dailyStreak + 1 : Math.max(0, dailyStreak - 1);
                  setDailyDone(nextDone);
                  setDailyStreak(nextStreak);
                  StorageService.set({
                    dailyFocus_text: dailyFocus,
                    dailyFocus_completed: nextDone,
                    dailyFocus_date: new Date().toISOString().slice(0, 10),
                    dailyFocus_streak: nextStreak
                  });
                }}
                sx={{ p: 0.25, color: 'inherit' }}
              />
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontWeight: 700, display: 'block', lineHeight: 1.1, opacity: 0.8 }} variant="caption">
                  TODAY&apos;S FOCUS
                </Typography>
                <Typography
                  variant="body2"
                  noWrap
                  onClick={() => setDailyEditing(true)}
                  sx={{ fontWeight: 700, textDecoration: dailyDone ? 'line-through' : 'none', cursor: 'pointer' }}
                >
                  {dailyFocus}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {dailyStreak > 0 && <Chip label={`${dailyStreak}d`} size="small" color="warning" sx={{ height: 20, fontSize: 10 }} />}
              <IconButton
                size="small"
                color="inherit"
                onClick={() => {
                  setDailyFocus('');
                  setDailyDone(false);
                  StorageService.set({ dailyFocus_text: '', dailyFocus_completed: false });
                }}
              >
                <CloseRoundedIcon sx={{ fontSize: 14 }} />
              </IconButton>
            </Box>
          </Box>
        )}
      </Box>

      {/* M3 Connected Section Switcher */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '4px' }}>
        {(
          [
            { id: 'tasks', label: 'Tasks' },
            { id: 'habits', label: 'Habits & Streaks' }
          ] as const
        ).map((tab, idx) => {
          const active = section === tab.id;
          return (
            <Box
              key={tab.id}
              onClick={() => setSection(tab.id)}
              sx={(theme) => ({
                py: 0.9,
                textAlign: 'center',
                borderRadius: active ? '999px' : idx === 0 ? '20px 8px 8px 20px' : '8px 20px 20px 8px',
                fontSize: '0.78rem',
                fontWeight: active ? 700 : 600,
                cursor: 'pointer',
                bgcolor: active ? theme.md3.secondaryContainer : theme.md3.surfaceContainer,
                color: active ? theme.md3.onSecondaryContainer : 'text.secondary',
                transition: 'all 0.16s ease'
              })}
            >
              {tab.label}
            </Box>
          );
        })}
      </Box>

      {/* Input Pill + Priority Pills */}
      <Stack spacing={1}>
        <Paper
          sx={(theme) => ({
            px: 1.75,
            py: 0.55,
            borderRadius: '999px',
            bgcolor: theme.md3.surfaceContainerHigh
          })}
        >
          <InputBase
            fullWidth
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAdd();
            }}
            placeholder={section === 'tasks' ? 'Add a new task... (Enter)' : 'Add a daily habit... (Enter)'}
            sx={{ fontSize: 13 }}
          />
        </Paper>

        {section === 'tasks' && (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
              Priority:
            </Typography>
            <Box sx={{ display: 'flex', gap: '3px' }}>
              {PRIORITIES.map((p, idx) => {
                const active = priority === p.id;
                return (
                  <Box
                    key={p.id}
                    onClick={() => setPriority(p.id)}
                    sx={(theme) => ({
                      px: 1.5,
                      py: 0.4,
                      fontSize: '0.7rem',
                      fontWeight: active ? 700 : 500,
                      cursor: 'pointer',
                      borderRadius: active ? '999px' : idx === 0 ? '14px 5px 5px 14px' : idx === 2 ? '5px 14px 14px 5px' : '5px',
                      bgcolor: active ? theme.md3.tertiaryContainer : theme.md3.surfaceContainer,
                      color: active ? theme.md3.onTertiaryContainer : 'text.secondary'
                    })}
                  >
                    {p.label}
                  </Box>
                );
              })}
            </Box>
          </Box>
        )}
      </Stack>

      {/* Filter Pills */}
      {section === 'tasks' && (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {(['all', 'today', 'active', 'completed'] as const).map((f) => {
            const active = filter === f;
            return (
              <Chip
                key={f}
                label={f === 'completed' ? 'Done' : f.charAt(0).toUpperCase() + f.slice(1)}
                size="small"
                onClick={() => setFilter(f)}
                sx={(theme) => ({
                  flex: 1,
                  fontSize: 11,
                  fontWeight: active ? 700 : 500,
                  bgcolor: active ? theme.md3.secondaryContainer : theme.md3.surfaceContainer,
                  color: active ? theme.md3.onSecondaryContainer : 'text.secondary'
                })}
              />
            );
          })}
        </Box>
      )}

      {/* List */}
      <Stack spacing={0.85} sx={{ maxHeight: 230, overflowY: 'auto' }}>
        {section === 'tasks' ? (
          filteredTodos.length === 0 ? (
            <Typography variant="caption" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
              All done! Enjoy the clarity.
            </Typography>
          ) : (
            filteredTodos.map((todo) => (
              <Box
                key={todo.id}
                sx={(theme) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  px: 1.25,
                  py: 0.85,
                  borderRadius: '18px',
                  bgcolor: theme.md3.surfaceContainer,
                  opacity: todo.done ? 0.6 : 1
                })}
              >
                <Checkbox
                  size="small"
                  checked={todo.done}
                  onChange={() => saveTodos(todos.map((t) => (t.id === todo.id ? { ...t, done: !t.done } : t)))}
                  sx={{ p: 0.25 }}
                />
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    flexShrink: 0,
                    bgcolor:
                      todo.priority === 'high' ? 'error.main' : todo.priority === 'low' ? 'text.disabled' : 'primary.main'
                  }}
                />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    variant="body2"
                    sx={{ fontSize: 13, textDecoration: todo.done ? 'line-through' : 'none', wordBreak: 'break-word' }}
                  >
                    {todo.text}
                  </Typography>
                </Box>
                <Tooltip title={todo.isToday ? 'Remove from Today' : 'Mark for Today'}>
                  <IconButton
                    size="small"
                    color={todo.isToday ? 'primary' : 'default'}
                    onClick={() => saveTodos(todos.map((t) => (t.id === todo.id ? { ...t, isToday: !t.isToday } : t)))}
                  >
                    <WbSunnyRoundedIcon sx={{ fontSize: 14 }} />
                  </IconButton>
                </Tooltip>
                <IconButton size="small" onClick={() => saveTodos(todos.filter((t) => t.id !== todo.id))}>
                  <CloseRoundedIcon sx={{ fontSize: 14 }} />
                </IconButton>
              </Box>
            ))
          )
        ) : (
          habits.map((h) => (
            <Box
              key={h.id}
              sx={(theme) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                px: 1.25,
                py: 0.85,
                borderRadius: '18px',
                bgcolor: theme.md3.surfaceContainer,
                opacity: h.completedToday ? 0.65 : 1
              })}
            >
              <Checkbox
                size="small"
                checked={h.completedToday}
                onChange={() =>
                  saveHabits(
                    habits.map((item) =>
                      item.id === h.id
                        ? {
                            ...item,
                            completedToday: !item.completedToday,
                            streak: !item.completedToday ? item.streak + 1 : Math.max(0, item.streak - 1)
                          }
                        : item
                    )
                  )
                }
                sx={{ p: 0.25 }}
              />
              <Typography variant="body2" sx={{ flex: 1, fontSize: 13, textDecoration: h.completedToday ? 'line-through' : 'none' }}>
                {h.title}
              </Typography>
              <Chip
                icon={<StarRoundedIcon sx={{ fontSize: 13 }} />}
                label={`${h.streak}d`}
                size="small"
                color="warning"
                sx={{ height: 22, fontSize: 10.5 }}
              />
              <IconButton size="small" onClick={() => saveHabits(habits.filter((item) => item.id !== h.id))}>
                <CloseRoundedIcon sx={{ fontSize: 14 }} />
              </IconButton>
            </Box>
          ))
        )}
      </Stack>

      {section === 'tasks' && todos.some((t) => t.done) && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button size="small" onClick={() => saveTodos(todos.filter((t) => !t.done))}>
            Clear completed
          </Button>
        </Box>
      )}
    </Box>
  );
};
