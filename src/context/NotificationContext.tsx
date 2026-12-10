import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Alert, Box, Button, IconButton, Snackbar, Stack, Typography } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { StorageService } from '../services/storage';
import type { NotificationItem } from '../types/app';

export interface NotifyOptions {
  title: string;
  message?: string;
  type?: 'info' | 'success' | 'warning' | 'pulse';
  duration?: number;
  recordHistory?: boolean;
  osNotify?: boolean;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastItem extends NotifyOptions {
  id: string;
}

interface NotificationContextValue {
  history: NotificationItem[];
  unreadCount: number;
  dnd: boolean;
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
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
    StorageService.get<{ notifications_history?: NotificationItem[]; notifications_dnd?: boolean }>([
      'notifications_history',
      'notifications_dnd'
    ]).then((data) => {
      if (Array.isArray(data.notifications_history)) setHistory(data.notifications_history);
      setDnd(Boolean(data.notifications_dnd));
    });
  }, []);

  const notify = useCallback(
    (opts: NotifyOptions) => {
      const { title, message = '', type = 'info', duration = 5000, recordHistory = true, osNotify = false } = opts;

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

      if (dnd) return;

      const toastId = 'toast_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
      setToasts((prev) => [...prev.slice(-3), { ...opts, id: toastId }]);

      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== toastId));
      }, duration + 400);

      if (osNotify && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        try {
          new Notification(title, { body: message, icon: 'assets/icons/icon128.png' });
        } catch {
          // ignore
        }
      }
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
      const next = prev.map((h) => ({ ...h, read: true }));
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
    <NotificationContext.Provider
      value={{ history, unreadCount, dnd, toasts, dismissToast, notify, toggleDnd, markAllRead, clearHistory }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

/**
 * Rendered inside ThemeProvider (App.tsx) so Snackbars & Alerts inherit dynamic MD3 palettes.
 */
export const NotificationToastHost: React.FC = () => {
  const { toasts, dismissToast } = useNotify();

  return (
    <Stack
      spacing={1}
      sx={{
        position: 'fixed',
        bottom: { xs: 84, md: 20 },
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
            sx={(theme) => ({
              width: '100%',
              borderRadius: '22px',
              alignItems: 'center',
              bgcolor:
                t.type === 'warning'
                  ? theme.md3.tertiaryContainer
                  : theme.md3.primaryContainer,
              color:
                t.type === 'warning'
                  ? theme.md3.onTertiaryContainer
                  : theme.md3.onPrimaryContainer,
              '& .MuiAlert-icon': {
                color: 'inherit'
              },
              boxShadow: '0 12px 32px rgba(0,0,0,0.28)'
            })}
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
              <Typography variant="caption" sx={{ display: 'block', opacity: 0.9 }}>
                {t.message}
              </Typography>
            )}
          </Alert>
        </Snackbar>
      ))}
    </Stack>
  );
};

export function useNotify() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotify must be used within NotificationProvider');
  return ctx;
}
