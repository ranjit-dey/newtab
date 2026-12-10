import React, { useState } from 'react';
import { Avatar, Box } from '@mui/material';
import { SHORTCUT_SHAPE_STYLES, type ShortcutShape } from '../theme/tokens';

export function getFaviconCandidates(url: string): string[] {
  const candidates: string[] = [];
  try {
    const parsed = new URL(url);
    if (typeof chrome !== 'undefined' && chrome.runtime?.getURL) {
      candidates.push(chrome.runtime.getURL(`_favicon/?pageUrl=${encodeURIComponent(url)}&size=64`));
    }
    candidates.push(`${parsed.origin}/favicon.ico`);
    candidates.push(`https://www.google.com/s2/favicons?domain=${parsed.hostname}&sz=128`);
    candidates.push(`https://icons.duckduckgo.com/ip3/${parsed.hostname}.ico`);
  } catch {
    // ignore
  }
  return candidates;
}

interface FaviconThumbProps {
  url: string;
  title: string;
  shape: ShortcutShape;
  compact?: boolean;
  size?: number;
}

export const FaviconThumb: React.FC<FaviconThumbProps> = ({
  url,
  title,
  shape,
  compact = false,
  size: customSize
}) => {
  const [attempt, setAttempt] = useState(0);
  const candidates = React.useMemo(() => getFaviconCandidates(url), [url]);
  const shapeCfg = SHORTCUT_SHAPE_STYLES[shape] || SHORTCUT_SHAPE_STYLES.squircle;
  const size = customSize ?? (compact ? 32 : 40);
  const iconSize = customSize ? Math.round(customSize * 0.54) : compact ? 16 : 22;

  return (
    <Box
      sx={(theme) => ({
        width: size,
        height: size,
        borderRadius: shapeCfg.borderRadius,
        clipPath: shapeCfg.clipPath,
        bgcolor: theme.md3.surfaceContainerHighest,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        overflow: 'hidden'
      })}
    >
      {attempt < candidates.length ? (
        <Box
          component="img"
          src={candidates[attempt]}
          alt={title}
          onError={() => setAttempt((a) => a + 1)}
          onLoad={(e: React.SyntheticEvent<HTMLImageElement>) => {
            if (e.currentTarget.naturalWidth <= 1) setAttempt((a) => a + 1);
          }}
          sx={{ width: iconSize, height: iconSize, objectFit: 'contain' }}
        />
      ) : (
        <Avatar sx={{ width: size, height: size, fontSize: 13, fontWeight: 700, bgcolor: 'primary.main', color: 'primary.contrastText' }}>
          {(title || '?')[0].toUpperCase()}
        </Avatar>
      )}
    </Box>
  );
};
