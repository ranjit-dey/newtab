import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { StorageService } from '../../services/storage';

interface DayStat {
  key: string;
  label: string;
  count: number;
}

export const FocusWeeklyChart: React.FC<{ todayCount: number }> = ({ todayCount }) => {
  const [days, setDays] = useState<DayStat[]>([]);

  useEffect(() => {
    const keys: string[] = [];
    const meta: { key: string; label: string }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const k = `pomodoroStreak_${iso}`;
      keys.push(k);
      meta.push({
        key: k,
        label: i === 0 ? 'Today' : d.toLocaleDateString(undefined, { weekday: 'narrow' })
      });
    }
    StorageService.get<Record<string, number>>(keys).then((data) => {
      setDays(
        meta.map((m, idx) => ({
          key: m.key,
          label: m.label,
          count: idx === meta.length - 1 ? Math.max(todayCount, data[m.key] || 0) : data[m.key] || 0
        }))
      );
    });
  }, [todayCount]);

  const maxVal = Math.max(4, ...days.map((d) => d.count));

  return (
    <Box sx={(theme) => ({ width: '100%', p: 1.75, borderRadius: '22px', bgcolor: theme.md3.surfaceContainer })}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.25 }}>
        <Typography sx={{ fontWeight: 700 }} variant="caption">
          7-Day Focus Activity
        </Typography>
        <Typography variant="caption" color="primary.main" sx={{ fontWeight: 700 }}>
          {days.reduce((acc, d) => acc + d.count, 0)} total
        </Typography>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0.75, alignItems: 'end', height: 58 }}>
        {days.map((d) => {
          const pct = Math.max(14, Math.round((d.count / maxVal) * 100));
          return (
            <Box
              key={d.key}
              sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5, height: '100%', justifyContent: 'flex-end' }}
            >
              <Box
                sx={(theme) => ({
                  width: '100%',
                  maxWidth: 22,
                  height: `${pct}%`,
                  borderRadius: '999px',
                  bgcolor: d.count > 0 ? 'primary.main' : theme.md3.surfaceContainerHighest,
                  transition: 'height 0.25s ease'
                })}
              />
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.64rem', fontWeight: d.label === 'Today' ? 700 : 500 }}>
                {d.label}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};
