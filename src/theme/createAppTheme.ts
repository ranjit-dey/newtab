import { createTheme } from '@mui/material/styles';
import { MD3_PALETTES, type Md3PaletteKey } from './tokens';

declare module '@mui/material/styles' {
  interface Theme {
    md3: {
      surfaceContainerLowest: string;
      surfaceContainerLow: string;
      surfaceContainer: string;
      surfaceContainerHigh: string;
      surfaceContainerHighest: string;
      primaryContainer: string;
      onPrimaryContainer: string;
      secondaryContainer: string;
      onSecondaryContainer: string;
      tertiary: string;
      tertiaryContainer: string;
      onTertiaryContainer: string;
      outline: string;
      outlineVariant: string;
      blurEnabled: boolean;
    };
  }
  interface ThemeOptions {
    md3?: Theme['md3'];
  }
}

export function createAppTheme(
  paletteKey: Md3PaletteKey,
  resolvedMode: 'dark' | 'light',
  enableUiBlur: boolean
) {
  const paletteGroup = MD3_PALETTES[paletteKey] || MD3_PALETTES.plum;
  const t = paletteGroup[resolvedMode];

  const paperBg = enableUiBlur ? t.surfaceGlass : t.surfaceContainer;
  const elevatedBg = enableUiBlur ? t.surfaceGlassHigh : t.surfaceContainerHigh;
  const blurFilter = enableUiBlur ? 'blur(28px) saturate(150%)' : 'none';

  return createTheme({
    palette: {
      mode: resolvedMode,
      primary: {
        main: t.primary,
        contrastText: t.onPrimary
      },
      secondary: {
        main: t.secondary,
        contrastText: t.onSecondaryContainer
      },
      background: {
        default: t.surface,
        paper: paperBg
      },
      text: {
        primary: t.textPrimary,
        secondary: t.textSecondary
      },
      divider: t.outlineVariant
    },
    shape: {
      borderRadius: 16
    },
    typography: {
      fontFamily: '"Plus Jakarta Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      h1: { fontFamily: '"Outfit", "Plus Jakarta Sans", sans-serif', fontWeight: 700, letterSpacing: '-0.025em' },
      h2: { fontFamily: '"Outfit", "Plus Jakarta Sans", sans-serif', fontWeight: 700, letterSpacing: '-0.02em' },
      h3: { fontFamily: '"Outfit", "Plus Jakarta Sans", sans-serif', fontWeight: 600 },
      h4: { fontFamily: '"Outfit", "Plus Jakarta Sans", sans-serif', fontWeight: 600 },
      h5: { fontFamily: '"Outfit", "Plus Jakarta Sans", sans-serif', fontWeight: 600 },
      h6: { fontFamily: '"Outfit", "Plus Jakarta Sans", sans-serif', fontWeight: 600 },
      button: { textTransform: 'none', fontWeight: 600, letterSpacing: '0.01em' }
    },
    md3: {
      surfaceContainerLowest: t.surfaceContainerLowest,
      surfaceContainerLow: enableUiBlur ? t.surfaceGlass : t.surfaceContainerLow,
      surfaceContainer: paperBg,
      surfaceContainerHigh: elevatedBg,
      surfaceContainerHighest: t.surfaceContainerHighest,
      primaryContainer: t.primaryContainer,
      onPrimaryContainer: t.onPrimaryContainer,
      secondaryContainer: t.secondaryContainer,
      onSecondaryContainer: t.onSecondaryContainer,
      tertiary: t.tertiary,
      tertiaryContainer: t.tertiaryContainer,
      onTertiaryContainer: t.onTertiaryContainer,
      outline: t.outline,
      outlineVariant: t.outlineVariant,
      blurEnabled: enableUiBlur
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          'html, body, #root': {
            height: '100%',
            width: '100%',
            margin: 0,
            padding: 0,
            overflowX: 'hidden',
            fontFamily: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif'
          },
          '::-webkit-scrollbar': { width: '6px', height: '6px' },
          '::-webkit-scrollbar-track': { background: 'transparent' },
          '::-webkit-scrollbar-thumb': {
            background: resolvedMode === 'dark' ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.18)',
            borderRadius: '999px'
          }
        }
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            backgroundColor: paperBg,
            backdropFilter: blurFilter,
            WebkitBackdropFilter: blurFilter,
            border: `1px solid ${t.outlineVariant}`,
            transition: 'background-color 0.22s cubic-bezier(0.2, 0, 0, 1), border-color 0.22s ease, transform 0.2s cubic-bezier(0.2, 0, 0, 1)'
          }
        }
      },
      MuiCard: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            backgroundColor: enableUiBlur ? t.surfaceGlass : t.surfaceContainerLow,
            backdropFilter: blurFilter,
            WebkitBackdropFilter: blurFilter,
            border: `1px solid ${t.outlineVariant}`,
            borderRadius: 24
          }
        }
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            backgroundImage: 'none',
            backgroundColor: t.surfaceContainer,
            backdropFilter: enableUiBlur ? 'blur(34px)' : 'none',
            WebkitBackdropFilter: enableUiBlur ? 'blur(34px)' : 'none',
            border: `1px solid ${t.outlineVariant}`,
            borderRadius: 28,
            boxShadow: '0 24px 64px rgba(0, 0, 0, 0.36)'
          }
        }
      },
      MuiPopover: {
        styleOverrides: {
          paper: {
            backgroundImage: 'none',
            backgroundColor: t.surfaceContainerHigh,
            backdropFilter: enableUiBlur ? 'blur(28px)' : 'none',
            WebkitBackdropFilter: enableUiBlur ? 'blur(28px)' : 'none',
            border: `1px solid ${t.outlineVariant}`,
            borderRadius: 24,
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.28)'
          }
        }
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 999,
            paddingInline: 18,
            boxShadow: 'none',
            '&:hover': { boxShadow: 'none' }
          }
        }
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 999,
            fontWeight: 600
          }
        }
      },
      MuiTab: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            minHeight: 36,
            borderRadius: 999,
            fontWeight: 600,
            fontSize: '0.8rem'
          }
        }
      },
      MuiSwitch: {
        styleOverrides: {
          root: { padding: 7 },
          thumb: { boxShadow: 'none' },
          track: { borderRadius: 999 }
        }
      }
    }
  });
}
