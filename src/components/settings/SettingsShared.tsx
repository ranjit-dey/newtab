import React from 'react';
import { Box, Switch, Typography, type SxProps, type Theme } from '@mui/material';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';

export const M3SectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Typography
    variant="subtitle2"
    color="primary.main"
    sx={{ fontWeight: 700, fontSize: '0.82rem', letterSpacing: '0.02em', mb: 1.25 }}
  >
    {children}
  </Typography>
);

interface PreviewOptionCardProps {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  sx?: SxProps<Theme>;
}

/**
 * Interactive Material 3 filled tonal selection card with clear primaryContainer selection.
 */
export const PreviewOptionCard: React.FC<PreviewOptionCardProps> = ({ selected, onClick, children, sx }) => (
  <Box
    onClick={onClick}
    sx={[
      (theme) => ({
        p: 1.75,
        borderRadius: '22px',
        border: 'none',
        outline: selected ? '2px solid' : '2px solid transparent',
        outlineColor: selected ? 'primary.main' : 'transparent',
        bgcolor: selected ? theme.md3.primaryContainer : theme.md3.surfaceContainer,
        color: selected ? theme.md3.onPrimaryContainer : 'text.primary',
        cursor: 'pointer',
        transition: 'all 0.18s cubic-bezier(0.2, 0, 0, 1)',
        '&:hover': {
          bgcolor: selected ? theme.md3.primaryContainer : theme.md3.surfaceContainerHigh
        }
      }),
      ...(Array.isArray(sx) ? sx : sx ? [sx] : [])
    ]}
  >
    {children}
  </Box>
);

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  sublabel?: string;
  icon?: React.ReactNode;
}

interface ConnectedSegmentedRowProps<T extends string> {
  value: T;
  options: SegmentedOption<T>[];
  onChange: (value: T) => void;
}

/**
 * Material 3 Expressive Connected Button Group with outer pill corners, squircle seams,
 * and animated full-pill selection morph.
 */
export function ConnectedSegmentedRow<T extends string>({
  value,
  options,
  onChange
}: ConnectedSegmentedRowProps<T>) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: `repeat(${options.length}, 1fr)`,
        gap: '4px'
      }}
    >
      {options.map((opt, idx) => {
        const selected = value === opt.value;
        const isFirst = idx === 0;
        const isLast = idx === options.length - 1;
        const radius = selected
          ? '999px'
          : isFirst && isLast
            ? '999px'
            : isFirst
              ? '24px 8px 8px 24px'
              : isLast
                ? '8px 24px 24px 8px'
                : '8px';

        return (
          <Box
            key={opt.value}
            onClick={() => onChange(opt.value)}
            sx={(theme) => ({
              py: opt.sublabel ? 1.5 : 1.35,
              px: 1.75,
              borderRadius: radius,
              bgcolor: selected ? theme.md3.secondaryContainer : theme.md3.surfaceContainer,
              color: selected ? theme.md3.onSecondaryContainer : 'text.primary',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1,
              cursor: 'pointer',
              userSelect: 'none',
              transition: 'all 0.18s cubic-bezier(0.2, 0, 0, 1)',
              '&:hover': {
                bgcolor: selected ? theme.md3.secondaryContainer : theme.md3.surfaceContainerHigh
              }
            })}
          >
            {selected ? <CheckRoundedIcon sx={{ fontSize: 17 }} /> : opt.icon}
            <Box sx={{ textAlign: opt.sublabel ? 'left' : 'center' }}>
              <Typography sx={{ fontWeight: selected ? 700 : 600 }} variant="body2">
                {opt.label}
              </Typography>
              {opt.sublabel && (
                <Typography variant="caption" sx={{ display: 'block', opacity: 0.78, lineHeight: 1.2 }}>
                  {opt.sublabel}
                </Typography>
              )}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}

interface ToggleSettingRowProps {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/**
 * Standard M3 tonal preference row with title, helper description, and M3 Switch.
 */
export const ToggleSettingRow: React.FC<ToggleSettingRowProps> = ({
  title,
  description,
  checked,
  onChange
}) => (
  <Box
    sx={(theme) => ({
      px: 2.25,
      py: 1.75,
      borderRadius: '22px',
      bgcolor: theme.md3.surfaceContainer,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 2
    })}
  >
    <Box>
      <Typography sx={{ fontWeight: 600 }} variant="body2">
        {title}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {description}
      </Typography>
    </Box>
    <Switch checked={checked} onChange={(e) => onChange(e.target.checked)} />
  </Box>
);
