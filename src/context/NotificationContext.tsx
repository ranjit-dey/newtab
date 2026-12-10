import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  IconButton,
  Snackbar,
  Stack,
  Typography
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import type { NotificationItem } from '../types/app';
import { StorageService } from '../services/storage';

export interface NotifyOptions {
  title: string;
  message?: string;
  type?: 'info' | 'success' | 'warning' | 'pulse';
  actionLabel?: string;
  onAction?: () => void;
  duration?: number;
  recordHistory?: boolean;
  bypassDnd?: boolean;
  osNotify?: boolean;
}

interface ToastItem extends NotifyOptions {
  id: string;
}

interface NotificationContextValue {
  history: NotificationItem[];
  unreadCount: number;
  dnd: boolean;
  notify: (opts: NotifyOptions) => void;
  toggleDnd: () => void;
  markAllRead: () => void;
  clearHistory: () => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [history, setHistory] = useState<NotificationItem[]>([]);
  const [dnd, setDnd] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    StorageService.get<{ notifications_dnd?: boolean; notifications_history?: NotificationItem[] }>([
      'notifications_dnd',
      'notifications_history'
    ]).then((saved) => {
      setDnd(!!saved.notifications_dnd);
      if (Array.isArray(saved.notifications_history)) {
        setHistory(saved.notifications_history.slice(0, 30));
      }
    });
  }, []);

  const notify = useCallback(
    (opts: NotifyOptions) => {
      const {
        title,
        message = '',
        type = 'info',
        actionLabel,
        onAction,
        duration = 5000,
        recordHistory = true,
        bypassDnd = false,
        osNotify = false
      } = opts;

      if (recordHistory) {
        const entry: NotificationItem = {
          id: 'notif_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          title,
          message,
          type,
          time: Date.now(),
          read: false
        };
        setHistory((prev) => {
          const next = [entry, ...prev].slice(0, 30);
          StorageService.set({ notifications_history: next });
          return next;
        });
      }

      if (osNotify && !dnd && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        try {
          new Notification(title, { body: message, icon: 'assets/icons/icon128.png' });
        } catch {
          // ignore
        }
      }

      if (dnd && !bypassDnd) return;

      const id = 'toast_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
      setToasts((prev) => [...prev.slice(-3), { id, title, message, type, actionLabel, onAction, duration }]);
    },
    [dnd]
  );

  const toggleDnd = useCallback(() => {
    setDnd((prev) => {
      const next = !prev;
      StorageService.set({ notifications_dnd: next });
      return next;
    });
  }, []);

  const markAllRead = useCallback(() => {
    setHistory((prev) => {
      if (!prev.some((n) => !n.read)) return prev;
      const next = prev.map((n) => ({ ...n, read: true }));
      StorageService.set({ notifications_history: next });
      return next;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    StorageService.set({ notifications_history: [] });
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const unreadCount = history.filter((h) => !h.read).length;

  return (
    <NotificationContext.Provider value={{ history, unreadCount, dnd, notify, toggleDnd, markAllRead, clearHistory }}>
      {children}
      <Stack
        spacing={1}
        sx={{
          position: 'fixed',
          bottom: 20,
          left: 24,
          zIndex: 2000,
          pointerEvents: 'none',
          maxWidth: 380
        }}
      >
        {toasts.map((t) => (
          <Snackbar
            key={t.id}
            open
            autoHideDuration={t.duration || 5000}
            onClose={() => dismissToast(t.id)}
            sx={{ position: 'static', transform: 'none', pointerEvents: 'auto' }}
          >
            <Alert
              severity={t.type === 'pulse' ? 'info' : t.type || 'info'}
              variant="filled"
              sx={{
                width: '100%',
                borderRadius: 2.5,
                alignItems: 'center',
                boxShadow: '0 12px 32px rgba(0,0,0,0.38)'
              }}
              action={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  {t.actionLabel && t.onAction && (
                    <Button
                      size="small"
                      color="inherit"
                      onClick={() => {
                        dismissToast(t.id);
                        t.onAction?.();
                      }}
                    >
                      {t.actionLabel}
                    </Button>
                  )}
                  <IconButton size="small" color="inherit" onClick={() => dismissToast(t.id)}>
                    <CloseRoundedIcon fontSize="small" />
                  </IconButton>
                </Box>
              }
            >
              <Typography sx={{ fontWeight: 700, lineHeight: 1.25 }} variant="subtitle2">
                {t.title}
              </Typography>
              {t.message && (
                <Typography variant="caption" sx={{ display: "block", opacity: 0.9 }}>
                  {t.message}
                </Typography>
              )}
            </Alert>
          </Snackbar>
        ))}
      </Stack>
    </NotificationContext.Provider>
  );
};

export function useNotify() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotify must be used within NotificationProvider');
  return ctx;
}
