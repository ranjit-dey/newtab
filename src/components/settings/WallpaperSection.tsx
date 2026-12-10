import React, { useRef, useState } from 'react';
import { Box, Button, Chip, Slider, Stack, TextField, Typography } from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import UploadFileRoundedIcon from '@mui/icons-material/UploadFileRounded';
import { useApp } from '../../context/AppContext';
import { useNotify } from '../../context/NotificationContext';
import { SOLID_COLOR_PRESETS, WALLPAPER_PRESETS } from '../../types/app';
import { PreviewOptionCard, ToggleSettingRow } from './SettingsShared';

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
  const { settings, updateSettings } = useApp();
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
    <Stack spacing={2.5}>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.25 }}>
        <PreviewOptionCard
          selected={settings.bgType === 'wallpaper'}
          onClick={() => updateSettings({ bgType: 'wallpaper' })}
          sx={{ textAlign: 'center' }}
        >
          <Typography sx={{ fontWeight: 700 }} variant="body2">
            Wallpaper Image
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Presets or custom photo
          </Typography>
        </PreviewOptionCard>
        <PreviewOptionCard
          selected={settings.bgType === 'solid'}
          onClick={() => updateSettings({ bgType: 'solid' })}
          sx={{ textAlign: 'center' }}
        >
          <Typography sx={{ fontWeight: 700 }} variant="body2">
            Solid / Minimal Tone
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Zero-distraction backdrop
          </Typography>
        </PreviewOptionCard>
      </Box>

      {settings.bgType === 'wallpaper' ? (
        <>
          <ToggleSettingRow
            title="Auto-Rotate Wallpaper Daily"
            description="Cycles through curated wallpaper presets once per day"
            checked={settings.autoRotateWallpaper}
            onChange={(checked) => updateSettings({ autoRotateWallpaper: checked })}
          />

          <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: 'wrap' }}>
            {WALLPAPER_CATEGORIES.map((cat) => (
              <Chip
                key={cat}
                label={cat.charAt(0).toUpperCase() + cat.slice(1)}
                size="small"
                color={wpCategory === cat ? 'primary' : 'default'}
                onClick={() => setWpCategory(cat)}
              />
            ))}
          </Stack>

          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(126px, 1fr))', gap: 1.25 }}>
            {filteredWallpapers.map(([key, wp]) => {
              const selected = settings.theme === key;
              const isGradient = wp.url.startsWith('linear-gradient');
              return (
                <Box
                  key={key}
                  onClick={() => updateSettings({ theme: key, bgType: 'wallpaper', customBgUrl: '' })}
                  sx={{
                    borderRadius: 2,
                    overflow: 'hidden',
                    border: '2px solid',
                    borderColor: selected ? 'primary.main' : 'divider',
                    cursor: 'pointer',
                    position: 'relative',
                    height: 76,
                    bgcolor: 'background.default',
                    backgroundImage: isGradient ? wp.url : `url(${wp.url})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                  }}
                >
                  <Box
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(to top, rgba(0,0,0,0.72), transparent 60%)',
                      display: 'flex',
                      alignItems: 'flex-end',
                      justifyContent: 'space-between',
                      p: 0.75
                    }}
                  >
                    <Typography sx={{ fontWeight: 600, fontSize: '0.68rem', color: '#fff' }} variant="caption" noWrap>
                      {wp.name}
                    </Typography>
                    {selected && <CheckCircleRoundedIcon sx={{ fontSize: 15, color: 'primary.light' }} />}
                  </Box>
                </Box>
              );
            })}
          </Box>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ alignItems: 'center' }}>
            <TextField
              size="small"
              fullWidth
              placeholder="Paste custom wallpaper image URL (https://...)"
              value={customUrlInput}
              onChange={(e) => setCustomUrlInput(e.target.value)}
            />
            <Button
              variant="outlined"
              sx={{ flexShrink: 0 }}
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
              Upload Photo
            </Button>
          </Stack>

          <Stack spacing={1.5}>
            <Box>
              <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                <Typography sx={{ fontWeight: 600 }} variant="caption">
                  Wallpaper Blur
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {settings.bgBlur}px
                </Typography>
              </Stack>
              <Slider
                size="small"
                min={0}
                max={24}
                value={settings.bgBlur}
                onChange={(_, v) => updateSettings({ bgBlur: Number(v) })}
              />
            </Box>
            <Box>
              <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                <Typography sx={{ fontWeight: 600 }} variant="caption">
                  Wallpaper Brightness
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {settings.bgBrightness}%
                </Typography>
              </Stack>
              <Slider
                size="small"
                min={35}
                max={120}
                value={settings.bgBrightness}
                onChange={(_, v) => updateSettings({ bgBrightness: Number(v) })}
              />
            </Box>
          </Stack>
        </>
      ) : (
        <Stack spacing={2}>
          <Typography sx={{ fontWeight: 700 }} variant="subtitle2">
            Solid Background Presets
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 1 }}>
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
              Custom Color:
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
