function hexToHsl(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  const r = ((num >> 16) & 255) / 255;
  const g = ((num >> 8) & 255) / 255;
  const b = (num & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function hslToHex(h: number, s: number, l: number): string {
  const hh = ((h % 360) + 360) % 360;
  const ss = Math.max(0, Math.min(100, s)) / 100;
  const ll = Math.max(0, Math.min(100, l)) / 100;
  const a = ss * Math.min(ll, 1 - ll);
  const f = (n: number) => {
    const k = (n + hh / 30) % 12;
    const color = ll - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
}

import type { Md3PaletteTokens } from '../theme/tokens';

/**
 * Generates an M3 tonal palette from a seed hex color for Pixel Monet theming.
 */
export function buildMonetPaletteFromHex(seedHex: string): Md3PaletteTokens {
  const [h, rawS] = hexToHsl(seedHex || '#7d4495');
  const s = Math.max(24, Math.min(78, rawS || 45));
  const secH = (h + 24) % 360;
  const tertH = (h + 58) % 360;
  const ns = Math.min(18, Math.round(s * 0.28));

  const darkSurface = hslToHex(h, ns, 8);
  const lightSurface = hslToHex(h, Math.min(24, ns + 8), 98);

  return {
    label: 'Wallpaper Monet',
    dark: {
      primary: hslToHex(h, Math.min(84, s + 18), 80),
      onPrimary: hslToHex(h, Math.min(82, s + 10), 20),
      primaryContainer: hslToHex(h, Math.min(72, s + 4), 30),
      onPrimaryContainer: hslToHex(h, Math.min(90, s + 20), 90),
      secondary: hslToHex(secH, Math.round(s * 0.45), 78),
      secondaryContainer: hslToHex(secH, Math.round(s * 0.42), 29),
      onSecondaryContainer: hslToHex(secH, Math.round(s * 0.55), 90),
      tertiary: hslToHex(tertH, Math.min(76, s + 8), 80),
      tertiaryContainer: hslToHex(tertH, Math.round(s * 0.55), 31),
      onTertiaryContainer: hslToHex(tertH, Math.min(85, s + 12), 90),
      surface: darkSurface,
      surfaceContainerLowest: hslToHex(h, ns, 6),
      surfaceContainerLow: hslToHex(h, ns, 11),
      surfaceContainer: hslToHex(h, ns, 14),
      surfaceContainerHigh: hslToHex(h, ns, 18),
      surfaceContainerHighest: hslToHex(h, ns, 22),
      surfaceGlass: hexToRgba(hslToHex(h, ns, 11), 0.72),
      surfaceGlassHigh: hexToRgba(hslToHex(h, ns, 18), 0.84),
      outline: 'rgba(255, 255, 255, 0.14)',
      outlineVariant: 'rgba(255, 255, 255, 0.08)',
      textPrimary: hslToHex(h, 16, 93),
      textSecondary: hslToHex(h, 14, 78)
    },
    light: {
      primary: hslToHex(h, Math.min(80, s + 10), 40),
      onPrimary: '#ffffff',
      primaryContainer: hslToHex(h, Math.min(88, s + 16), 90),
      onPrimaryContainer: hslToHex(h, Math.min(85, s + 12), 14),
      secondary: hslToHex(secH, Math.round(s * 0.4), 40),
      secondaryContainer: hslToHex(secH, Math.round(s * 0.52), 90),
      onSecondaryContainer: hslToHex(secH, Math.round(s * 0.48), 16),
      tertiary: hslToHex(tertH, Math.min(72, s + 5), 42),
      tertiaryContainer: hslToHex(tertH, Math.min(80, s + 12), 90),
      onTertiaryContainer: hslToHex(tertH, Math.min(80, s + 10), 15),
      surface: lightSurface,
      surfaceContainerLowest: '#ffffff',
      surfaceContainerLow: hslToHex(h, Math.min(20, ns + 6), 96),
      surfaceContainer: hslToHex(h, Math.min(20, ns + 6), 93),
      surfaceContainerHigh: hslToHex(h, Math.min(20, ns + 6), 91),
      surfaceContainerHighest: hslToHex(h, Math.min(20, ns + 6), 88),
      surfaceGlass: hexToRgba(lightSurface, 0.8),
      surfaceGlassHigh: hexToRgba(hslToHex(h, Math.min(20, ns + 6), 93), 0.9),
      outline: 'rgba(0, 0, 0, 0.16)',
      outlineVariant: 'rgba(0, 0, 0, 0.09)',
      textPrimary: hslToHex(h, 18, 12),
      textSecondary: hslToHex(h, 14, 30)
    }
  };
}

/**
 * Samples dominant vibrant accent color from a wallpaper URL/dataURI via HTML5 canvas.
 */
export async function extractAccentFromImage(imageUrl: string): Promise<string | null> {
  if (!imageUrl || imageUrl === 'dynamic' || imageUrl.startsWith('linear-gradient')) return null;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const size = 24;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const data = ctx.getImageData(0, 0, size, size).data;
        let bestScore = -1;
        let bestRgb: [number, number, number] | null = null;

        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 180) continue;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const lum = (max + min) / 510;
          const sat = max === 0 ? 0 : (max - min) / max;
          // Favor rich chromatic tones, avoid pure white or pitch black
          const score = sat * 2.2 - Math.abs(lum - 0.5) * 0.9;
          if (score > bestScore) {
            bestScore = score;
            bestRgb = [r, g, b];
          }
        }
        if (!bestRgb) {
          resolve(null);
          return;
        }
        const toHex = (n: number) => n.toString(16).padStart(2, '0');
        resolve(`#${toHex(bestRgb[0])}${toHex(bestRgb[1])}${toHex(bestRgb[2])}`);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = imageUrl;
  });
}
