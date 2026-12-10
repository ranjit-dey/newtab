export type Md3PaletteKey = 'plum' | 'ocean' | 'sage' | 'amber' | 'slate' | 'monet';
export type ThemeMode = 'dark' | 'light' | 'system';
export type ClockStyle =
  | 'minimal'
  | 'capsule'
  | 'digital'
  | 'editorial'
  | 'bento'
  | 'analog'
  | 'stacked'
  | 'outline'
  | 'ring';
export type ShortcutShape = 'squircle' | 'circle' | 'square' | 'cookie' | 'clover' | 'sunny';

export interface Md3ColorScheme {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  surface: string;
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
  surfaceGlass: string;
  surfaceGlassHigh: string;
  outline: string;
  outlineVariant: string;
  textPrimary: string;
  textSecondary: string;
}

export interface Md3PaletteTokens {
  label: string;
  dark: Md3ColorScheme;
  light: Md3ColorScheme;
}

export const MD3_PALETTES: Record<Exclude<Md3PaletteKey, 'monet'>, Md3PaletteTokens> = {
  plum: {
    label: 'Pixel Plum',
    dark: {
      primary: '#e9b9ff',
      onPrimary: '#4b1763',
      primaryContainer: '#642f7b',
      onPrimaryContainer: '#f8d8ff',
      secondary: '#d6bfd8',
      secondaryContainer: '#524056',
      onSecondaryContainer: '#f2dbf3',
      tertiary: '#f6b7bc',
      tertiaryContainer: '#673b40',
      onTertiaryContainer: '#ffdadc',
      surface: '#161118',
      surfaceContainerLowest: '#110c12',
      surfaceContainerLow: '#1e1820',
      surfaceContainer: '#231c25',
      surfaceContainerHigh: '#2e2630',
      surfaceContainerHighest: '#39303b',
      surfaceGlass: 'rgba(30, 24, 32, 0.72)',
      surfaceGlassHigh: 'rgba(46, 38, 48, 0.84)',
      outline: 'rgba(248, 216, 255, 0.14)',
      outlineVariant: 'rgba(255, 255, 255, 0.08)',
      textPrimary: '#f3ebf4',
      textSecondary: '#cfc2d1'
    },
    light: {
      primary: '#7d4495',
      onPrimary: '#ffffff',
      primaryContainer: '#f8d8ff',
      onPrimaryContainer: '#300046',
      secondary: '#69586e',
      secondaryContainer: '#f1dbf5',
      onSecondaryContainer: '#241729',
      tertiary: '#825156',
      tertiaryContainer: '#ffdadc',
      onTertiaryContainer: '#331015',
      surface: '#fdf7ff',
      surfaceContainerLowest: '#ffffff',
      surfaceContainerLow: '#f8f1f9',
      surfaceContainer: '#f2ebf3',
      surfaceContainerHigh: '#ece5ed',
      surfaceContainerHighest: '#e6dfe8',
      surfaceGlass: 'rgba(253, 247, 255, 0.78)',
      surfaceGlassHigh: 'rgba(242, 235, 243, 0.90)',
      outline: 'rgba(125, 68, 149, 0.16)',
      outlineVariant: 'rgba(31, 25, 34, 0.09)',
      textPrimary: '#1f1921',
      textSecondary: '#4d4350'
    }
  },
  ocean: {
    label: 'Pixel Cobalt',
    dark: {
      primary: '#abc7ff',
      onPrimary: '#0c2f68',
      primaryContainer: '#27477f',
      onPrimaryContainer: '#d7e3ff',
      secondary: '#bec7dc',
      secondaryContainer: '#3e4759',
      onSecondaryContainer: '#dae3f8',
      tertiary: '#ddbce0',
      tertiaryContainer: '#563e5c',
      onTertiaryContainer: '#fad8fc',
      surface: '#111319',
      surfaceContainerLowest: '#0c0e13',
      surfaceContainerLow: '#191c23',
      surfaceContainer: '#1d2028',
      surfaceContainerHigh: '#272b34',
      surfaceContainerHighest: '#323640',
      surfaceGlass: 'rgba(25, 28, 35, 0.72)',
      surfaceGlassHigh: 'rgba(39, 43, 52, 0.84)',
      outline: 'rgba(171, 199, 255, 0.14)',
      outlineVariant: 'rgba(255, 255, 255, 0.08)',
      textPrimary: '#e3e6ef',
      textSecondary: '#c3c7d4'
    },
    light: {
      primary: '#355ca8',
      onPrimary: '#ffffff',
      primaryContainer: '#d9e2ff',
      onPrimaryContainer: '#001944',
      secondary: '#575e71',
      secondaryContainer: '#dbe2f9',
      onSecondaryContainer: '#141b2c',
      tertiary: '#715573',
      tertiaryContainer: '#fbd7fc',
      onTertiaryContainer: '#29132d',
      surface: '#faf9ff',
      surfaceContainerLowest: '#ffffff',
      surfaceContainerLow: '#f3f3fb',
      surfaceContainer: '#ededf5',
      surfaceContainerHigh: '#e7e7f0',
      surfaceContainerHighest: '#e1e2ea',
      surfaceGlass: 'rgba(250, 249, 255, 0.80)',
      surfaceGlassHigh: 'rgba(237, 237, 245, 0.90)',
      outline: 'rgba(53, 92, 168, 0.16)',
      outlineVariant: 'rgba(15, 23, 42, 0.09)',
      textPrimary: '#1a1c22',
      textSecondary: '#454752'
    }
  },
  sage: {
    label: 'Botanical Sage',
    dark: {
      primary: '#9ad4b0',
      onPrimary: '#00391f',
      primaryContainer: '#175135',
      onPrimaryContainer: '#b5f1cb',
      secondary: '#b6ccb9',
      secondaryContainer: '#384b3d',
      onSecondaryContainer: '#d2e8d4',
      tertiary: '#a4cddb',
      tertiaryContainer: '#234c57',
      onTertiaryContainer: '#c0e9f7',
      surface: '#101511',
      surfaceContainerLowest: '#0b0f0c',
      surfaceContainerLow: '#181d19',
      surfaceContainer: '#1c221d',
      surfaceContainerHigh: '#262d27',
      surfaceContainerHighest: '#313832',
      surfaceGlass: 'rgba(24, 29, 25, 0.72)',
      surfaceGlassHigh: 'rgba(38, 45, 39, 0.84)',
      outline: 'rgba(154, 212, 176, 0.14)',
      outlineVariant: 'rgba(255, 255, 255, 0.08)',
      textPrimary: '#e1e7e1',
      textSecondary: '#bcc6bd'
    },
    light: {
      primary: '#2f6a4b',
      onPrimary: '#ffffff',
      primaryContainer: '#b2f1c9',
      onPrimaryContainer: '#002111',
      secondary: '#4f6354',
      secondaryContainer: '#d1e8d5',
      onSecondaryContainer: '#0d1f14',
      tertiary: '#3b6470',
      tertiaryContainer: '#bfeaf7',
      onTertiaryContainer: '#001f26',
      surface: '#f6fbf5',
      surfaceContainerLowest: '#ffffff',
      surfaceContainerLow: '#f0f5ef',
      surfaceContainer: '#eaeFEA',
      surfaceContainerHigh: '#e4eae4',
      surfaceContainerHighest: '#dfe4de',
      surfaceGlass: 'rgba(246, 251, 245, 0.80)',
      surfaceGlassHigh: 'rgba(234, 239, 234, 0.90)',
      outline: 'rgba(47, 106, 75, 0.16)',
      outlineVariant: 'rgba(22, 31, 25, 0.09)',
      textPrimary: '#181d19',
      textSecondary: '#414942'
    }
  },
  amber: {
    label: 'Warm Clay',
    dark: {
      primary: '#ffb87d',
      onPrimary: '#4d2600',
      primaryContainer: '#6d3902',
      onPrimaryContainer: '#ffdcbe',
      secondary: '#e3c0a5',
      secondaryContainer: '#5a422f',
      onSecondaryContainer: '#ffdcbe',
      tertiary: '#c4cb97',
      tertiaryContainer: '#444a21',
      onTertiaryContainer: '#e0e7b1',
      surface: '#18120e',
      surfaceContainerLowest: '#120d09',
      surfaceContainerLow: '#201a16',
      surfaceContainer: '#251e19',
      surfaceContainerHigh: '#302823',
      surfaceContainerHighest: '#3b332d',
      surfaceGlass: 'rgba(32, 26, 22, 0.72)',
      surfaceGlassHigh: 'rgba(48, 40, 35, 0.84)',
      outline: 'rgba(255, 184, 125, 0.14)',
      outlineVariant: 'rgba(255, 255, 255, 0.08)',
      textPrimary: '#f0e5dd',
      textSecondary: '#d1c3b8'
    },
    light: {
      primary: '#8e4f17',
      onPrimary: '#ffffff',
      primaryContainer: '#ffdcbe',
      onPrimaryContainer: '#2f1400',
      secondary: '#745944',
      secondaryContainer: '#ffdcbe',
      onSecondaryContainer: '#2a1808',
      tertiary: '#5b6137',
      tertiaryContainer: '#e0e7b1',
      onTertiaryContainer: '#191d00',
      surface: '#fff8f4',
      surfaceContainerLowest: '#ffffff',
      surfaceContainerLow: '#fbf1eb',
      surfaceContainer: '#f5ece5',
      surfaceContainerHigh: '#efe6df',
      surfaceContainerHighest: '#eae0d9',
      surfaceGlass: 'rgba(255, 248, 244, 0.80)',
      surfaceGlassHigh: 'rgba(245, 236, 229, 0.90)',
      outline: 'rgba(142, 79, 23, 0.16)',
      outlineVariant: 'rgba(33, 24, 19, 0.09)',
      textPrimary: '#221a14',
      textSecondary: '#51443b'
    }
  },
  slate: {
    label: 'Monochrome Slate',
    dark: {
      primary: '#c9d2e3',
      onPrimary: '#242b38',
      primaryContainer: '#3b4352',
      onPrimaryContainer: '#e5eeff',
      secondary: '#c4c7ce',
      secondaryContainer: '#43474e',
      onSecondaryContainer: '#e0e3ea',
      tertiary: '#d8c2cd',
      tertiaryContainer: '#53414b',
      onTertiaryContainer: '#f5dde9',
      surface: '#121316',
      surfaceContainerLowest: '#0d0e11',
      surfaceContainerLow: '#1a1c20',
      surfaceContainer: '#1e2025',
      surfaceContainerHigh: '#292b31',
      surfaceContainerHighest: '#34363d',
      surfaceGlass: 'rgba(26, 28, 32, 0.74)',
      surfaceGlassHigh: 'rgba(41, 43, 49, 0.86)',
      outline: 'rgba(201, 210, 227, 0.14)',
      outlineVariant: 'rgba(255, 255, 255, 0.08)',
      textPrimary: '#e4e6ec',
      textSecondary: '#c2c5ce'
    },
    light: {
      primary: '#4b5568',
      onPrimary: '#ffffff',
      primaryContainer: '#dfe7fa',
      onPrimaryContainer: '#0d1727',
      secondary: '#5b5e66',
      secondaryContainer: '#e0e3eb',
      onSecondaryContainer: '#181c22',
      tertiary: '#6d5863',
      tertiaryContainer: '#f6dbe8',
      onTertiaryContainer: '#26161f',
      surface: '#f9f9fc',
      surfaceContainerLowest: '#ffffff',
      surfaceContainerLow: '#f3f3f7',
      surfaceContainer: '#edeef2',
      surfaceContainerHigh: '#e7e8ec',
      surfaceContainerHighest: '#e2e2e7',
      surfaceGlass: 'rgba(249, 249, 252, 0.80)',
      surfaceGlassHigh: 'rgba(237, 238, 242, 0.90)',
      outline: 'rgba(75, 85, 104, 0.16)',
      outlineVariant: 'rgba(15, 23, 42, 0.09)',
      textPrimary: '#1a1b1f',
      textSecondary: '#45474e'
    }
  }
};

export const SHORTCUT_SHAPE_STYLES: Record<ShortcutShape, { label: string; borderRadius: string; clipPath?: string }> = {
  squircle: { label: 'Squircle', borderRadius: '14px' },
  circle: { label: 'Circle', borderRadius: '50%' },
  square: { label: 'Rounded', borderRadius: '8px' },
  cookie: { label: 'Pebble', borderRadius: '38% 62% 62% 38% / 44% 44% 56% 56%' },
  clover: { label: 'Petal', borderRadius: '50% 18% 50% 18%' },
  sunny: {
    label: 'Scallop',
    borderRadius: '14px',
    clipPath: 'polygon(50% 0%, 65% 15%, 85% 15%, 85% 35%, 100% 50%, 85% 65%, 85% 85%, 65% 85%, 50% 100%, 35% 85%, 15% 85%, 15% 65%, 0% 50%, 15% 35%, 15% 15%, 35% 15%)'
  }
};
