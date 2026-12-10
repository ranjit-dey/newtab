import React from 'react';
import { Box, Switch, Typography, type SxProps, type Theme } from '@mui/material';

interface PreviewOptionCardProps {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  sx?: SxProps<Theme>;
}

/**
 * Interactive M3 tonal selection card used across Settings to show live visual previews.
 */
export const PreviewOptionCard: React.FC<PreviewOptionCardProps> = ({ selected, onClick, children, sx }) => (
  <Box
    onClick={onClick}
    sx={[
      (theme) => ({
        p: 1.5,
        borderRadius: 3,
        border: '1px solid',
        borderColor: selected ? 'primary.main' : theme.md3.outlineVariant,
        bgcolor: selected ? theme.md3.primaryContainer : theme.md3.surfaceContainerLow,
        color: selected ? theme.md3.onPrimaryContainer : 'text.primary',
        cursor: 'pointer',
        transition: 'all 0.16s cubic-bezier(0.2, 0, 0, 1)',
        '&:hover': {
          borderColor: selected ? 'primary.main' : 'text.secondary',
          bgcolor: selected ? theme.md3.primaryContainer : theme.md3.surfaceContainerHigh
        }
      }),
      ...(Array.isArray(sx) ? sx : sx ? [sx] : [])
    ]}
  >
    {children}
  </Box>
);

interface ToggleSettingRowProps {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/**
 * Standard M3 bordered preference row with title, helper description, and switch.
 */
export const ToggleSettingRow: React.FC<ToggleSettingRowProps> = ({
  title,
  description,
  checked,
  onChange
}) => (
  <Box
    sx={{
      p: 1.5,
      borderRadius: 2,
      border: '1px solid',
      borderColor: 'divider',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 2
    }}
  >
    <Box>
      <Typography sx={{ fontWeight: 700 }} variant="body2">
        {title}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {description}
      </Typography>
    </Box>
    <Switch checked={checked} onChange={(e) => onChange(e.target.checked)} />
  </Box>
);
