import type { Theme, ThemeComponents } from '@salvon/ui'
import { type CSSObject, keyframes } from '@salvon/ui/esixs'

const spin = keyframes({ to: { transform: 'rotate(360deg)' } })

const focusRing = (t: Theme): CSSObject => ({
  outline: `2px solid ${t.vars.color.focus}`,
  outlineOffset: 2,
})

const control = (t: Theme): CSSObject => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: t.vars.space[2],
  boxSizing: 'border-box',
  height: 36,
  padding: `0 ${t.vars.space[3]}`,
  border: `1px solid ${t.vars.color.border}`,
  borderRadius: t.vars.radius.md,
  background: t.vars.color.surface,
  color: t.vars.color.text,
  font: 'inherit',
  fontSize: t.vars.font.md,
  fontWeight: 500,
  lineHeight: 1,
  textDecoration: 'none',
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  userSelect: 'none',
  transition: `background ${t.vars.duration.fast}, border-color ${t.vars.duration.fast}, color ${t.vars.duration.fast}`,
  '&:focus-visible': focusRing(t),
  '&[data-disabled]': { opacity: 0.5, cursor: 'not-allowed' },
})

const idle = '&:hover:not([data-disabled], [data-loading])'

export const components: ThemeComponents = {
  Button: {
    styles: {
      root: (t) => ({
        ...control(t),
        [idle]: { background: t.vars.color.surfaceAlt },
        '&[data-variant="primary"]': {
          background: t.vars.color.accent,
          borderColor: t.vars.color.accent,
          color: t.vars.color.accentText,
          [idle]: { background: t.vars.color.accentHover, borderColor: t.vars.color.accentHover },
        },
        '&[data-variant="danger"]': {
          background: t.vars.color.dangerSoft,
          borderColor: t.vars.color.danger,
          color: t.vars.color.danger,
          [idle]: { background: t.vars.color.danger, color: t.vars.color.accentText },
        },
        '&[data-variant="ghost"]': {
          background: 'transparent',
          borderColor: 'transparent',
          [idle]: { background: t.vars.color.surfaceAlt },
        },
        '&[data-icon]': { width: 36, padding: 0 },
        '&[data-loading]': {
          cursor: 'progress',
          opacity: 0.75,
          '&::before': {
            content: '""',
            boxSizing: 'border-box',
            width: 14,
            height: 14,
            border: '2px solid currentColor',
            borderRightColor: 'transparent',
            borderRadius: t.vars.radius.full,
            animation: `${spin} 0.7s linear infinite`,
          },
        },
      }),
    },
  },

  Toggle: {
    styles: {
      root: (t) => ({
        ...control(t),
        color: t.vars.color.textMuted,
        '&:hover:not([data-disabled])': { background: t.vars.color.surfaceAlt, color: t.vars.color.text },
        '&[data-pressed]': {
          background: t.vars.color.accentSoft,
          borderColor: t.vars.color.accent,
          color: t.vars.color.accent,
          '&:hover:not([data-disabled])': { background: t.vars.color.accentSoft, color: t.vars.color.accent },
        },
      }),
    },
  },

  ToggleGroup: {
    styles: {
      root: (t) => ({
        display: 'inline-flex',
        gap: 2,
        padding: 2,
        border: `1px solid ${t.vars.color.border}`,
        borderRadius: t.vars.radius.md,
        background: t.vars.color.surfaceAlt,
        '&[data-orientation="vertical"]': { flexDirection: 'column', alignItems: 'stretch' },
        '& > button': {
          height: 30,
          minWidth: 30,
          padding: `0 ${t.vars.space[2]}`,
          borderRadius: t.vars.radius.sm,
        },
        '& > button:not([data-pressed])': { background: 'transparent', borderColor: 'transparent' },
        '& > button:not([data-pressed], [data-disabled]):hover': { background: t.vars.color.surface },
      }),
    },
  },

  Input: {
    styles: {
      root: (t) => ({
        boxSizing: 'border-box',
        width: '100%',
        height: 36,
        padding: `0 ${t.vars.space[3]}`,
        border: `1px solid ${t.vars.color.border}`,
        borderRadius: t.vars.radius.md,
        background: t.vars.color.surface,
        color: t.vars.color.text,
        font: 'inherit',
        fontSize: t.vars.font.md,
        outline: 'none',
        transition: `border-color ${t.vars.duration.fast}`,
        '&::placeholder': { color: t.vars.color.textMuted },
        '&:hover:not([data-disabled], [data-focused])': { borderColor: t.vars.color.textMuted },
        '&[data-focused]': {
          borderColor: t.vars.color.focus,
          outline: `2px solid ${t.vars.color.focus}`,
          outlineOffset: -1,
        },
        '&[data-invalid]': { borderColor: t.vars.color.danger, background: t.vars.color.dangerSoft },
        '&[data-invalid][data-focused]': { outlineColor: t.vars.color.danger },
        '&[data-disabled]': {
          background: t.vars.color.surfaceAlt,
          color: t.vars.color.textMuted,
          cursor: 'not-allowed',
        },
        '&:read-only:not([data-disabled])': { background: t.vars.color.surfaceAlt },
      }),
    },
  },

  InputNumber: {
    slotProps: {
      increment: { 'aria-label': 'Increase', title: 'Increase', children: '+' },
      decrement: { 'aria-label': 'Decrease', title: 'Decrease', children: '−' },
    },
    styles: {
      root: (t) => ({
        display: 'inline-flex',
        alignItems: 'stretch',
        alignSelf: 'flex-start',
        boxSizing: 'border-box',
        height: 36,
        border: `1px solid ${t.vars.color.border}`,
        borderRadius: t.vars.radius.md,
        background: t.vars.color.surface,
        color: t.vars.color.text,
        overflow: 'hidden',
        '&:focus-within': {
          borderColor: t.vars.color.focus,
          outline: `2px solid ${t.vars.color.focus}`,
          outlineOffset: -1,
        },
        '&[data-read-only]': { background: t.vars.color.surfaceAlt },
        '&[data-disabled]': {
          background: t.vars.color.surfaceAlt,
          color: t.vars.color.textMuted,
          cursor: 'not-allowed',
        },
      }),
      input: (t) => ({
        flex: 1,
        minWidth: 0,
        width: 88,
        padding: `0 ${t.vars.space[2]}`,
        border: 0,
        outline: 'none',
        background: 'transparent',
        color: 'inherit',
        font: 'inherit',
        fontSize: t.vars.font.md,
        fontVariantNumeric: 'tabular-nums',
        textAlign: 'right',
        '&[data-disabled]': { cursor: 'not-allowed' },
      }),
      increment: (t) => stepper(t),
      decrement: (t) => stepper(t),
    },
  },

  PinPad: {
    defaultProps: { autoFocus: false },
    styles: {
      root: (t) => ({ display: 'flex', gap: t.vars.space[2] }),
      input: (t) => ({
        boxSizing: 'border-box',
        width: 40,
        height: 44,
        padding: 0,
        border: `1px solid ${t.vars.color.border}`,
        borderRadius: t.vars.radius.md,
        background: t.vars.color.surface,
        color: t.vars.color.text,
        fontFamily: t.vars.font.mono,
        fontSize: t.vars.font.lg,
        fontWeight: 600,
        textAlign: 'center',
        outline: 'none',
        '&[data-filled]': { borderColor: t.vars.color.textMuted },
        '&[aria-invalid="true"]': {
          borderColor: t.vars.color.danger,
          background: t.vars.color.dangerSoft,
          color: t.vars.color.danger,
        },
        '&:focus': {
          borderColor: t.vars.color.focus,
          outline: `2px solid ${t.vars.color.focus}`,
          outlineOffset: -1,
        },
        '&:disabled': {
          background: t.vars.color.surfaceAlt,
          borderColor: t.vars.color.border,
          color: t.vars.color.textMuted,
          cursor: 'not-allowed',
        },
      }),
    },
  },
}

function stepper(t: Theme): CSSObject {
  return {
    width: 30,
    padding: 0,
    border: 0,
    borderLeft: `1px solid ${t.vars.color.border}`,
    background: 'transparent',
    color: 'inherit',
    font: 'inherit',
    fontSize: t.vars.font.lg,
    lineHeight: 1,
    cursor: 'pointer',
    '&:hover:not([data-disabled])': { background: t.vars.color.surfaceAlt },
    '&[data-disabled]': { color: t.vars.color.textMuted, opacity: 0.5, cursor: 'not-allowed' },
  }
}
