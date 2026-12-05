export const tokens = {
  color: {
    bg: '#f6f7f9',
    surface: '#ffffff',
    surfaceAlt: '#eef0f4',
    border: '#d9dde5',
    text: '#111827',
    textMuted: '#5b6472',
    accent: '#4f46e5',
    accentHover: '#4338ca',
    accentSoft: '#e8e7fd',
    accentText: '#ffffff',
    danger: '#dc2626',
    dangerSoft: '#fde8e8',
    success: '#15803d',
    successSoft: '#dff5e6',
    warning: '#b45309',
    warningSoft: '#fdf0d9',
    backdrop: 'rgba(17, 24, 39, 0.45)',
    focus: '#4f46e5',
  },
  radius: { sm: '4px', md: '8px', lg: '12px', full: '999px' },
  space: { 1: '4px', 2: '8px', 3: '12px', 4: '16px', 5: '24px', 6: '32px' },
  font: {
    body: 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    sm: '12px',
    md: '14px',
    lg: '16px',
    xl: '20px',
  },
  shadow: {
    sm: '0 1px 2px rgba(16, 24, 40, 0.08)',
    md: '0 4px 12px rgba(16, 24, 40, 0.12)',
    lg: '0 16px 40px rgba(16, 24, 40, 0.2)',
  },
  duration: { fast: '120ms', normal: '200ms' },
}

export const modes = {
  light: {},
  dark: {
    color: {
      bg: '#0e1014',
      surface: '#171a21',
      surfaceAlt: '#20242d',
      border: '#2e3440',
      text: '#eceff4',
      textMuted: '#9aa3b2',
      accent: '#818cf8',
      accentHover: '#a5b4fc',
      accentSoft: '#262a4a',
      accentText: '#0e1014',
      danger: '#f87171',
      dangerSoft: '#3b1d1d',
      success: '#4ade80',
      successSoft: '#163322',
      warning: '#fbbf24',
      warningSoft: '#3a2c10',
      backdrop: 'rgba(0, 0, 0, 0.6)',
      focus: '#a5b4fc',
    },
    shadow: {
      sm: '0 1px 2px rgba(0, 0, 0, 0.4)',
      md: '0 4px 12px rgba(0, 0, 0, 0.5)',
      lg: '0 16px 40px rgba(0, 0, 0, 0.6)',
    },
  },
  'high-contrast': {
    color: {
      bg: '#000000',
      surface: '#000000',
      surfaceAlt: '#1a1a1a',
      border: '#ffffff',
      text: '#ffffff',
      textMuted: '#e5e5e5',
      accent: '#ffd60a',
      accentHover: '#ffe45c',
      accentSoft: '#3d3300',
      accentText: '#000000',
      danger: '#ff6b6b',
      dangerSoft: '#4d0000',
      success: '#5dff8f',
      successSoft: '#003d14',
      warning: '#ffb020',
      warningSoft: '#4d3000',
      backdrop: 'rgba(0, 0, 0, 0.85)',
      focus: '#ffd60a',
    },
    shadow: { sm: 'none', md: '0 0 0 1px #ffffff', lg: '0 0 0 2px #ffffff' },
  },
}

declare module '@salvon/ui' {
  interface Register {
    tokens: typeof tokens
  }
}
