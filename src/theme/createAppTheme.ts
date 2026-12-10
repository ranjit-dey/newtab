import { createTheme } from '@mui/material/styles';
import { MD3_PALETTES, type Md3PaletteKey } from './tokens';
import { buildMonetPaletteFromHex } from '../services/colorExtractor';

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
  enableUiBlur: boolean,
  monetSeedHex = '#7d4495'
) {
  const paletteGroup =
    paletteKey === 'monet'
      ? buildMonetPaletteFromHex(monetSeedHex)
      : MD3_PALETTES[paletteKey as Exclude<Md3PaletteKey, 'monet'>] || MD3_PALETTES.plum;
  const t = paletteGroup[resolvedMode];

  const paperBg = enableUiBlur ? t.surfaceGlass : t.surfaceContainer;
  const cardBg = enableUiBlur ? t.surfaceGlass : t.surfaceContainerLow;
  const elevatedBg = enableUiBlur ? t.surfaceGlassHigh : t.surfaceContainerHigh;
  const blurFilter = enableUiBlur ? 'blur(24px) saturate(140%)' : 'none';
  const cardBorder = enableUiBlur ? `1px solid ${t.outlineVariant}` : 'none';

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
            border: cardBorder,
            transition: 'background-color 0.22s cubic-bezier(0.2, 0, 0, 1), border-color 0.22s ease, transform 0.2s cubic-bezier(0.2, 0, 0, 1)'
          }
        }
      },
      MuiCard: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            backgroundColor: cardBg,
            backdropFilter: blurFilter,
            WebkitBackdropFilter: blurFilter,
            border: cardBorder,
            borderRadius: 28
          }
        }
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            backgroundImage: 'none',
            backgroundColor: enableUiBlur ? t.surfaceGlass : t.surfaceContainer,
            backdropFilter: enableUiBlur ? 'blur(34px) saturate(160%)' : 'none',
            WebkitBackdropFilter: enableUiBlur ? 'blur(34px) saturate(160%)' : 'none',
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
            backgroundColor: enableUiBlur ? t.surfaceGlassHigh : t.surfaceContainerHigh,
            backdropFilter: enableUiBlur ? 'blur(28px) saturate(155%)' : 'none',
            WebkitBackdropFilter: enableUiBlur ? 'blur(28px) saturate(155%)' : 'none',
            border: `1px solid ${t.outlineVariant}`,
            borderRadius: 24,
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.28)'
          }
        }
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            backgroundImage: 'none',
            backgroundColor: enableUiBlur ? t.surfaceGlassHigh : t.surfaceContainerHigh,
            backdropFilter: enableUiBlur ? 'blur(28px) saturate(155%)' : 'none',
            WebkitBackdropFilter: enableUiBlur ? 'blur(28px) saturate(155%)' : 'none',
            borderRadius: 22,
            border: `1px solid ${t.outlineVariant}`,
            boxShadow: '0 14px 36px rgba(0, 0, 0, 0.28)'
          }
        }
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 18,
            backgroundColor: t.surfaceContainer,
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: t.outlineVariant
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: t.outline
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: t.primary,
              borderWidth: 2
            }
          }
        }
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            backgroundColor: t.surfaceContainerHighest,
            color: t.textPrimary,
            borderRadius: 10,
            fontSize: '0.75rem',
            fontWeight: 600
          }
        }
      },
      MuiCheckbox: {
        styleOverrides: {
          root: {
            color: t.textSecondary,
            '&.Mui-checked': {
              color: t.primary
            }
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
          root: {
            width: 52,
            height: 32,
            padding: 0,
            '& .MuiSwitch-switchBase': {
              padding: 0,
              margin: '8px',
              transitionDuration: '200ms',
              '&.Mui-checked': {
                transform: 'translateX(20px)',
                margin: '4px',
                color: t.onPrimary,
                '& .MuiSwitch-thumb': {
                  width: 24,
                  height: 24,
                  backgroundColor: t.onPrimary
                },
                '& + .MuiSwitch-track': {
                  backgroundColor: t.primary,
                  opacity: 1,
                  border: 0
                }
              }
            },
            '& .MuiSwitch-thumb': {
              boxSizing: 'border-box',
              width: 16,
              height: 16,
              backgroundColor: t.textSecondary,
              boxShadow: 'none',
              transition: 'width 180ms ease, height 180ms ease, background-color 180ms ease'
            },
            '& .MuiSwitch-track': {
              borderRadius: 999,
              backgroundColor: t.surfaceContainerHighest,
              border: `2px solid ${t.outline}`,
              opacity: 1
            }
          }
        }
      },
      MuiSlider: {
        styleOverrides: {
          root: {
            height: 10,
            padding: '13px 0'
          },
          rail: {
            height: 10,
            borderRadius: 999,
            backgroundColor: t.secondaryContainer,
            opacity: 1
          },
          track: {
            height: 10,
            borderRadius: 999,
            border: 'none',
            backgroundColor: t.primary
          },
          thumb: {
            width: 6,
            height: 26,
            borderRadius: 999,
            backgroundColor: t.primary,
            boxShadow: `0 0 0 3px ${t.surfaceContainer}`,
            '&:hover, &.Mui-focusVisible': {
              boxShadow: `0 0 0 4px ${t.surfaceContainer}, 0 0 0 8px ${t.primaryContainer}`
            }
          }
        }
      }
    }
  });
}
