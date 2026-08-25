/**
 * Design tokens — calm coach atmosphere (not purple-glow defaults).
 */
export const colors = {
  background: '#F3F0E8',
  backgroundAlt: '#E8E4D8',
  surface: '#FFFcf7',
  ink: '#1C2430',
  inkMuted: '#5A6573',
  inkSubtle: '#8A93A0',
  accent: '#1F6F5B',
  accentSoft: '#D8EDE6',
  danger: '#B42318',
  border: '#D6D0C4',
  white: '#FFFFFF',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const typography = {
  brand: {
    fontSize: 34,
    fontWeight: '700' as const,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  title: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: colors.ink,
  },
  body: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
    color: colors.ink,
  },
  caption: {
    fontSize: 13,
    fontWeight: '400' as const,
    color: colors.inkMuted,
  },
  label: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: colors.inkMuted,
  },
} as const;

export const theme = { colors, spacing, typography } as const;
