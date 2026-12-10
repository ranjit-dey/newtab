import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Chip,
  IconButton,
  InputBase,
  MenuItem,
  Paper,
  Select,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import WbSunnyRoundedIcon from '@mui/icons-material/WbSunnyRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import TrackChangesRoundedIcon from '@mui/icons-material/TrackChangesRounded';
import { StorageService } from '../../services/storage';
import type { HabitItem, TodoItem } from '../../types/app';

export const TasksPane: React.FC<{ onActiveCountChange?: (n: number) => void }> = ({ onActiveCountChange }) => {
  const [section, setSection] = useState<'tasks' | 'habits'>('tasks');
  const [filter, setFilter] = useState<'all' | 'today' | 'active' | 'completed'>('all');
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [habits, setHabits] = useState<HabitItem[]>([]);
  const [input, setInput] = useState('');
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');

  // Daily Focus ("The Big One")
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
            ? d.habits.map((h) => ({
                ...h,
                streak: h.completedToday ? h.streak : 0,
                completedToday: false
              }))
            : d.habits;
        setHabits(nextHabits);
        if (d.habits_last_date !== todayStr) {
          StorageService.set({ habits: nextHabits, habits_last_date: todayStr });
        }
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
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
      {/* Daily Primary Focus */}
      <Paper sx={{ p: 1.25, borderRadius: 2, bgcolor: 'action.hover' }}>
        {!dailyFocus || dailyEditing ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TrackChangesRoundedIcon color="primary" fontSize="small" />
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
              sx={{ flex: 1, fontSize: 13 }}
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
                sx={{ p: 0.25 }}
              />
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontWeight: 700, display: "block", lineHeight: 1 }} variant="caption" color="primary.main">
                  TODAY&apos;S FOCUS
                </Typography>
                <Typography
                  variant="body2"
                  noWrap
                  onClick={() => setDailyEditing(true)}
                  sx={{ fontWeight: 600, textDecoration: dailyDone ? 'line-through' : 'none', cursor: 'pointer' }}
                >
                  {dailyFocus}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {dailyStreak > 0 && <Chip label={`${dailyStreak}d`} size="small" color="warning" sx={{ height: 20, fontSize: 10 }} />}
              <IconButton
                size="small"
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
      </Paper>

      {/* Tasks vs Habits Switch */}
      <ToggleButtonGroup
        exclusive
        size="small"
        fullWidth
        value={section}
        onChange={(_, val) => val && setSection(val)}
      >
        <ToggleButton value="tasks">Tasks</ToggleButton>
        <ToggleButton value="habits">Habits &amp; Streaks</ToggleButton>
      </ToggleButtonGroup>

      {/* Add Input */}
      <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'center' }}>
        <Paper sx={{ flex: 1, px: 1.25, py: 0.4, borderRadius: 2 }}>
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
          <Select
            size="small"
            value={priority}
            onChange={(e) => setPriority(e.target.value as 'high' | 'medium' | 'low')}
            sx={{ fontSize: 12, height: 34, minWidth: 80 }}
          >
            <MenuItem value="high">High</MenuItem>
            <MenuItem value="medium">Med</MenuItem>
            <MenuItem value="low">Low</MenuItem>
          </Select>
        )}
      </Box>

      {/* Filter Chips */}
      {section === 'tasks' && (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {(['all', 'today', 'active', 'completed'] as const).map((f) => (
            <Chip
              key={f}
              label={f === 'completed' ? 'Done' : f.charAt(0).toUpperCase() + f.slice(1)}
              size="small"
              color={filter === f ? 'primary' : 'default'}
              onClick={() => setFilter(f)}
              sx={{ flex: 1, fontSize: 11, fontWeight: 600 }}
            />
          ))}
        </Box>
      )}

      {/* List */}
      <Stack spacing={0.75} sx={{ maxHeight: 240, overflowY: 'auto' }}>
        {section === 'tasks' ? (
          filteredTodos.length === 0 ? (
            <Typography variant="caption" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
              All done! Enjoy the clarity.
            </Typography>
          ) : (
            filteredTodos.map((todo) => (
              <Box
                key={todo.id}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  px: 1,
                  py: 0.75,
                  borderRadius: 2,
                  bgcolor: 'action.hover',
                  borderLeft: 3,
                  borderColor:
                    todo.priority === 'high' ? 'error.main' : todo.priority === 'low' ? 'text.disabled' : 'primary.main',
                  opacity: todo.done ? 0.6 : 1
                }}
              >
                <Checkbox
                  size="small"
                  checked={todo.done}
                  onChange={() =>
                    saveTodos(todos.map((t) => (t.id === todo.id ? { ...t, done: !t.done } : t)))
                  }
                  sx={{ p: 0.25 }}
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
                    onClick={() =>
                      saveTodos(todos.map((t) => (t.id === todo.id ? { ...t, isToday: !t.isToday } : t)))
                    }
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
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                px: 1,
                py: 0.75,
                borderRadius: 2,
                bgcolor: 'action.hover',
                opacity: h.completedToday ? 0.65 : 1
              }}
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
                sx={{ height: 20, fontSize: 10.5 }}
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
