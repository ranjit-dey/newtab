import React, { useRef, useState } from 'react';
import { Box, Button, Chip, Slider, Stack, TextField, Typography } from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import UploadFileRoundedIcon from '@mui/icons-material/UploadFileRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import { useApp } from '../../context/AppContext';
import { useNotify } from '../../context/NotificationContext';
import { SOLID_COLOR_PRESETS, WALLPAPER_PRESETS } from '../../types/app';
import { ConnectedSegmentedRow, M3SectionTitle, PreviewOptionCard, ToggleSettingRow } from './SettingsShared';

const WALLPAPER_CATEGORIES = ['all', 'material', 'nature', 'space', 'urban', 'minimal', 'abstract'] as const;

async function compressWallpaperFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxDim = 1920;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const webp = canvas.toDataURL('image/webp', 0.85);
        resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const WallpaperSection: React.FC = () => {
  const { settings, updateSettings, extractWallpaperMonet } = useApp();
  const { notify } = useNotify();

  const [wpCategory, setWpCategory] = useState<(typeof WALLPAPER_CATEGORIES)[number]>('all');
  const [customUrlInput, setCustomUrlInput] = useState('');
  const bgFileInputRef = useRef<HTMLInputElement>(null);

  const filteredWallpapers = Object.entries(WALLPAPER_PRESETS).filter(
    ([, wp]) => wpCategory === 'all' || wp.category === wpCategory
  );

  const handleUpload = async (file: File) => {
    try {
      const dataUrl = await compressWallpaperFile(file);
      await updateSettings({ theme: 'custom', bgType: 'wallpaper', customBgUrl: dataUrl });
      notify({ title: 'Wallpaper Applied', message: 'Custom wallpaper compressed and saved.', type: 'success' });
    } catch (err) {
      notify({
        title: 'Wallpaper Error',
        message: err instanceof Error ? err.message : 'Could not load image.',
        type: 'warning'
      });
    }
  };

  return (
    <Stack spacing={3}>
      <Box>
        <M3SectionTitle>Backdrop Style</M3SectionTitle>
        <ConnectedSegmentedRow<'wallpaper' | 'solid'>
          value={settings.bgType}
          onChange={(bgType) => updateSettings({ bgType })}
          options={[
            { value: 'wallpaper', label: 'Wallpaper Image', sublabel: 'Material You or photo' },
            { value: 'solid', label: 'Solid Color', sublabel: 'Minimal tonal surface' }
          ]}
        />
      </Box>

      {settings.bgType === 'wallpaper' ? (
        <>
          <ToggleSettingRow
            title="Auto-Rotate Wallpaper Daily"
            description="Cycles through curated wallpaper presets once per day"
            checked={settings.autoRotateWallpaper}
            onChange={(checked) => updateSettings({ autoRotateWallpaper: checked })}
          />

          <Box>
            <M3SectionTitle>Gallery</M3SectionTitle>
            <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: 'wrap', mb: 1.5 }}>
              {WALLPAPER_CATEGORIES.map((cat) => {
                const selected = wpCategory === cat;
                return (
                  <Chip
                    key={cat}
                    label={cat.charAt(0).toUpperCase() + cat.slice(1)}
                    size="small"
                    onClick={() => setWpCategory(cat)}
                    sx={(theme) => ({
                      bgcolor: selected ? theme.md3.secondaryContainer : theme.md3.surfaceContainer,
                      color: selected ? theme.md3.onSecondaryContainer : 'text.secondary'
                    })}
                  />
                );
              })}
            </Stack>

            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(128px, 1fr))', gap: 1.25 }}>
              {filteredWallpapers.map(([key, wp]) => {
                const selected = settings.theme === key;
                const isGradient = wp.url.startsWith('linear-gradient');
                const isDynamic = wp.url === 'dynamic';
                return (
                  <Box
                    key={key}
                    onClick={() => updateSettings({ theme: key, bgType: 'wallpaper', customBgUrl: '' })}
                    sx={(theme) => ({
                      borderRadius: '20px',
                      overflow: 'hidden',
                      outline: selected ? '3px solid' : 'none',
                      outlineColor: 'primary.main',
                      cursor: 'pointer',
                      position: 'relative',
                      height: 80,
                      bgcolor: 'background.default',
                      backgroundImage: isDynamic
                        ? `radial-gradient(circle at 75% 25%, ${theme.palette.primary.main}66 0%, transparent 58%), radial-gradient(circle at 22% 78%, ${theme.md3.tertiaryContainer} 0%, transparent 55%), linear-gradient(135deg, ${theme.palette.background.default} 0%, ${theme.md3.surfaceContainerHigh} 100%)`
                        : isGradient
                          ? wp.url
                          : `url(${wp.url})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center'
                    })}
                  >
                    <Box
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        background: 'linear-gradient(to top, rgba(0,0,0,0.72), transparent 60%)',
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'space-between',
                        p: 1
                      }}
                    >
                      <Typography sx={{ fontWeight: 600, fontSize: '0.68rem', color: '#fff' }} variant="caption" noWrap>
                        {wp.name}
                      </Typography>
                      {selected && <CheckCircleRoundedIcon sx={{ fontSize: 16, color: 'primary.light' }} />}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Box>

          <Box>
            <M3SectionTitle>Custom Wallpaper</M3SectionTitle>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ alignItems: 'center' }}>
              <TextField
                size="small"
                fullWidth
                placeholder="Paste custom wallpaper image URL (https://...)"
                value={customUrlInput}
                onChange={(e) => setCustomUrlInput(e.target.value)}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '18px' } }}
              />
              <Button
                sx={(theme) => ({
                  flexShrink: 0,
                  bgcolor: theme.md3.secondaryContainer,
                  color: theme.md3.onSecondaryContainer
                })}
                onClick={() => {
                  const clean = customUrlInput.trim();
                  if (!clean) return;
                  updateSettings({ theme: 'custom', bgType: 'wallpaper', customBgUrl: clean });
                  notify({ title: 'Wallpaper Updated', message: 'Custom image URL applied.', type: 'success' });
                }}
              >
                Apply URL
              </Button>
              <input
                ref={bgFileInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUpload(file);
                  e.target.value = '';
                }}
              />
              <Button
                variant="contained"
                startIcon={<UploadFileRoundedIcon />}
                sx={{ flexShrink: 0 }}
                onClick={() => bgFileInputRef.current?.click()}
              >
                Upload
              </Button>
            </Stack>
            <Button
              size="small"
              startIcon={<AutoAwesomeRoundedIcon sx={{ fontSize: 15 }} />}
              onClick={async () => {
                await extractWallpaperMonet();
                notify({ title: 'Pixel Monet Applied', message: 'UI palette synced to active wallpaper.', type: 'success', recordHistory: false, duration: 2200 });
              }}
              sx={(theme) => ({
                mt: 1.25,
                bgcolor: theme.md3.primaryContainer,
                color: theme.md3.onPrimaryContainer
              })}
            >
              Match UI Palette to Current Wallpaper (Monet)
            </Button>
          </Box>

          <Box sx={(theme) => ({ p: 2.25, borderRadius: '22px', bgcolor: theme.md3.surfaceContainer })}>
            <Stack spacing={2}>
              <Box>
                <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography sx={{ fontWeight: 600 }} variant="body2">
                    Wallpaper Blur
                  </Typography>
                  <Typography variant="body2" color="primary.main" sx={{ fontWeight: 700 }}>
                    {settings.bgBlur}px
                  </Typography>
                </Stack>
                <Slider
                  min={0}
                  max={24}
                  value={settings.bgBlur}
                  onChange={(_, v) => updateSettings({ bgBlur: Number(v) })}
                />
              </Box>
              <Box>
                <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography sx={{ fontWeight: 600 }} variant="body2">
                    Wallpaper Brightness
                  </Typography>
                  <Typography variant="body2" color="primary.main" sx={{ fontWeight: 700 }}>
                    {settings.bgBrightness}%
                  </Typography>
                </Stack>
                <Slider
                  min={35}
                  max={120}
                  value={settings.bgBrightness}
                  onChange={(_, v) => updateSettings({ bgBrightness: Number(v) })}
                />
              </Box>
            </Stack>
          </Box>
        </>
      ) : (
        <Stack spacing={2}>
          <M3SectionTitle>Solid Color Presets</M3SectionTitle>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(128px, 1fr))', gap: 1 }}>
            {SOLID_COLOR_PRESETS.map((preset) => (
              <PreviewOptionCard
                key={preset.hex}
                selected={settings.customColor.toLowerCase() === preset.hex.toLowerCase()}
                onClick={() => updateSettings({ bgType: 'solid', customColor: preset.hex })}
                sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
              >
                <Box
                  sx={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    bgcolor: preset.hex,
                    border: '1px solid rgba(255,255,255,0.2)',
                    flexShrink: 0
                  }}
                />
                <Typography sx={{ fontWeight: 600 }} variant="caption" noWrap>
                  {preset.name}
                </Typography>
              </PreviewOptionCard>
            ))}
          </Box>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Typography sx={{ fontWeight: 600 }} variant="body2">
              Custom Hex:
            </Typography>
            <input
              type="color"
              value={settings.customColor}
              onChange={(e) => updateSettings({ bgType: 'solid', customColor: e.target.value })}
              style={{ width: 42, height: 30, border: 'none', background: 'transparent', cursor: 'pointer' }}
            />
            <Typography variant="caption" color="text.secondary">
              {settings.customColor}
            </Typography>
          </Stack>
        </Stack>
      )}
    </Stack>
  );
};
