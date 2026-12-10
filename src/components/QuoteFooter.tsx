import React, { useEffect, useState } from 'react';
import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import { useApp } from '../context/AppContext';
import { StorageService } from '../services/storage';

const QUOTES = [
  { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { text: 'Simplicity is the soul of efficiency.', author: 'Austin Freeman' },
  { text: 'Make each day your masterpiece.', author: 'John Wooden' },
  { text: 'Focus is a muscle. The more you practice it, the stronger it gets.', author: 'Cal Newport' },
  { text: 'Do what you can, with what you have, where you are.', author: 'Theodore Roosevelt' },
  { text: 'Quality is not an act, it is a habit.', author: 'Aristotle' },
  { text: 'Small deeds done are better than great deeds planned.', author: 'Peter Marshall' },
  { text: 'Creativity is intelligence having fun.', author: 'Albert Einstein' },
  { text: 'The only way to do great work is to love what you do.', author: 'Steve Jobs' },
  { text: 'Begin anywhere, but begin now.', author: 'John Cage' }
];

export const QuoteFooter: React.FC = () => {
  const { settings } = useApp();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    StorageService.get<{ lastQuoteIndex?: number }>('lastQuoteIndex').then((saved) => {
      if (typeof saved.lastQuoteIndex === 'number') {
        setIndex(saved.lastQuoteIndex % QUOTES.length);
      } else {
        setIndex(Math.floor(Math.random() * QUOTES.length));
      }
    });
  }, []);

  if (!settings.showQuotes) return null;

  const q = QUOTES[index] || QUOTES[0];

  const handleNext = () => {
    const next = (index + 1) % QUOTES.length;
    setIndex(next);
    StorageService.set({ lastQuoteIndex: next });
  };

  return (
    <Box
      component="footer"
      sx={{
        display: 'flex',
        justifyContent: 'center',
        pb: 2,
        px: 2
      }}
    >
      <Box
        sx={(theme) => ({
          display: 'inline-flex',
          alignItems: 'center',
          gap: 1,
          px: 2,
          py: 0.5,
          borderRadius: '999px',
          bgcolor: theme.md3.surfaceContainerLow,
          border: `1px solid ${theme.md3.outlineVariant}`,
          backdropFilter: theme.md3.blurEnabled ? 'blur(20px)' : 'none',
          opacity: 0.85,
          transition: 'opacity 0.18s ease',
          '&:hover': { opacity: 1 }
        })}
      >
        <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
          &ldquo;{q.text}&rdquo; — {q.author}
        </Typography>
        <Tooltip title="Next quote">
          <IconButton size="small" onClick={handleNext} sx={{ p: 0.35 }}>
            <RefreshRoundedIcon sx={{ fontSize: 14 }} />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
};
