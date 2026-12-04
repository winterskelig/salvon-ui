import type { Theme, ThemeComponents } from '@salvon/ui'
import { keyframes } from '@salvon/ui/esixs'

const check = keyframes({ from: { opacity: 0, scale: '0.6' }, to: { opacity: 1, scale: '1' } })
const popIn = keyframes({ from: { opacity: 0, transform: 'scale(0.97)' }, to: { opacity: 1, transform: 'scale(1)' } })
const popOut = keyframes({ from: { opacity: 1, transform: 'scale(1)' }, to: { opacity: 0, transform: 'scale(0.97)' } })
const spin = keyframes({ to: { transform: 'rotate(360deg)' } })

const box = (t: Theme) => ({
  display: 'inline-grid',
  placeItems: 'center',
  flexShrink: 0,
  width: 18,
  height: 18,
  padding: 0,
  border: `1.5px solid ${t.vars.color.textMuted}`,
  background: t.vars.color.surface,
  cursor: 'pointer',
  transition: `background ${t.vars.duration.fast}, border-color ${t.vars.duration.fast}`,
  '&:hover:not([data-disabled], [data-read-only])': { borderColor: t.vars.color.accent },
  '&[data-read-only]': { cursor: 'default' },
  '&[data-disabled]': { opacity: 0.45, cursor: 'not-allowed' },
})

const spinner = (t: Theme) => ({
  content: '""',
  flexShrink: 0,
  width: 14,
  height: 14,
  borderRadius: t.vars.radius.full,
  border: `2px solid ${t.vars.color.border}`,
  borderTopColor: t.vars.color.accent,
  animation: `${spin} 700ms linear infinite`,
})

const iconButton = (t: Theme) => ({
  display: 'inline-grid',
  placeItems: 'center',
  flexShrink: 0,
  width: 24,
  height: 24,
  padding: 0,
  border: 0,
  borderRadius: t.vars.radius.sm,
  background: 'transparent',
  color: t.vars.color.textMuted,
  font: 'inherit',
  fontSize: t.vars.font.lg,
  lineHeight: 1,
  cursor: 'pointer',
  '&:hover:not(:disabled)': { background: t.vars.color.surfaceAlt, color: t.vars.color.text },
  '&:disabled': { cursor: 'not-allowed' },
})

const message = (t: Theme) => ({
  display: 'flex',
  alignItems: 'center',
  gap: t.vars.space[2],
  padding: `${t.vars.space[3]} ${t.vars.space[2]}`,
  fontSize: t.vars.font.md,
  color: t.vars.color.textMuted,
})

export const components: ThemeComponents = {
  Checkbox: {
    styles: {
      root: (t) => ({
        ...box(t),
        borderRadius: t.vars.radius.sm,
        color: t.vars.color.accentText,
        '&[data-checked], &[data-indeterminate]': {
          background: t.vars.color.accent,
          borderColor: t.vars.color.accent,
        },
        '&:is([data-checked], [data-indeterminate]):hover:not([data-disabled], [data-read-only])': {
          background: t.vars.color.accentHover,
          borderColor: t.vars.color.accentHover,
        },
      }),
      // the check mark and the dash are drawn with borders, so the theme needs no icon
      indicator: {
        display: 'block',
        width: 5,
        height: 9,
        borderRight: '2px solid currentColor',
        borderBottom: '2px solid currentColor',
        transform: 'translateY(-1px) rotate(45deg)',
        animation: `${check} 120ms ease-out`,
        '&[data-indeterminate]': { width: 8, height: 0, borderRight: 0, transform: 'none' },
      },
    },
  },

  CheckboxGroup: {
    styles: {
      root: (t) => ({ display: 'flex', flexDirection: 'column', gap: t.vars.space[2] }),
    },
  },

  Radio: {
    styles: {
      root: (t) => ({
        ...box(t),
        borderRadius: t.vars.radius.full,
        color: t.vars.color.accent,
        '&[data-checked]': { borderColor: t.vars.color.accent },
      }),
      indicator: (t) => ({
        width: 8,
        height: 8,
        borderRadius: t.vars.radius.full,
        background: 'currentColor',
        animation: `${check} 120ms ease-out`,
      }),
    },
  },

  RadioGroup: {
    styles: {
      root: (t) => ({
        display: 'flex',
        flexDirection: 'column',
        gap: t.vars.space[2],
        '&[data-orientation="horizontal"]': { flexDirection: 'row', flexWrap: 'wrap', gap: t.vars.space[4] },
      }),
    },
  },

  Switch: {
    styles: {
      root: (t) => ({
        display: 'inline-flex',
        alignItems: 'center',
        flexShrink: 0,
        width: 36,
        height: 20,
        padding: 2,
        border: 0,
        borderRadius: t.vars.radius.full,
        background: t.vars.color.textMuted,
        cursor: 'pointer',
        transition: `background ${t.vars.duration.normal}`,
        '&[data-checked]': { background: t.vars.color.accent },
        '&[data-checked]:hover:not([data-disabled], [data-read-only])': { background: t.vars.color.accentHover },
        '&[data-read-only]': { cursor: 'default' },
        '&[data-disabled]': { opacity: 0.45, cursor: 'not-allowed' },
      }),
      thumb: (t) => ({
        width: 16,
        height: 16,
        borderRadius: t.vars.radius.full,
        background: t.vars.color.surface,
        boxShadow: t.vars.shadow.sm,
        transition: `transform ${t.vars.duration.normal}`,
        '&[data-checked]': { transform: 'translateX(16px)', background: t.vars.color.accentText },
      }),
    },
  },

  Slider: {
    styles: {
      root: (t) => ({
        display: 'flex',
        flexDirection: 'column',
        gap: t.vars.space[3],
        width: 240,
        maxWidth: '100%',
        '&[data-orientation="vertical"]': { alignItems: 'center', width: 'auto', height: 180 },
        '&[data-disabled]': { opacity: 0.5 },
      }),
      track: (t) => ({
        height: 6,
        margin: '5px 8px',
        borderRadius: t.vars.radius.full,
        background: t.vars.color.border,
        cursor: 'pointer',
        // taller hit area than the visible rail
        '&::before': { content: '""', position: 'absolute', inset: '-8px 0' },
        '&[data-orientation="vertical"]': {
          flex: 1,
          width: 6,
          height: 'auto',
          margin: '8px 5px',
          '&::before': { inset: '0 -8px' },
        },
        '&[data-disabled]': { cursor: 'not-allowed' },
      }),
      indicator: (t) => ({
        borderRadius: 'inherit',
        background: t.vars.color.accent,
        '&[data-disabled]': { background: t.vars.color.textMuted },
      }),
      thumb: (t) => ({
        width: 16,
        height: 16,
        borderRadius: t.vars.radius.full,
        border: `2px solid ${t.vars.color.accent}`,
        background: t.vars.color.surface,
        boxShadow: t.vars.shadow.sm,
        cursor: 'grab',
        transition: `box-shadow ${t.vars.duration.fast}`,
        '&:hover:not([data-disabled]), &[data-dragging]:focus': { boxShadow: `0 0 0 5px ${t.vars.color.accentSoft}` },
        '&[data-dragging]': { cursor: 'grabbing' },
        '&[data-disabled]': { borderColor: t.vars.color.textMuted, cursor: 'not-allowed' },
      }),
      value: (t) => ({
        fontFamily: t.vars.font.mono,
        fontSize: t.vars.font.sm,
        fontVariantNumeric: 'tabular-nums',
        color: t.vars.color.textMuted,
      }),
    },
  },

  Select: {
    slotProps: {
      popup: { offset: 4 },
      clear: { 'aria-label': 'Clear', title: 'Clear', children: '×' },
      trigger: { 'aria-label': 'Toggle options', title: 'Toggle options' },
      // Select.Tag renders a Chip, which reads the Chip theme - `styles.tag` never reaches it, `slotProps.tag.ex` does
      tag: {
        ex: (t) => ({
          gap: 2,
          maxWidth: '100%',
          padding: '1px 2px 1px 8px',
          border: `1px solid ${t.vars.color.border}`,
          borderRadius: t.vars.radius.sm,
          background: t.vars.color.surfaceAlt,
          color: t.vars.color.text,
          fontSize: t.vars.font.sm,
          lineHeight: '20px',
          cursor: 'default',
          '& > span': { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
          '& > button': {
            display: 'inline-grid',
            placeItems: 'center',
            width: 18,
            height: 18,
            padding: 0,
            border: 0,
            borderRadius: t.vars.radius.sm,
            background: 'transparent',
            color: t.vars.color.textMuted,
            font: 'inherit',
            fontSize: t.vars.font.md,
            lineHeight: 1,
            cursor: 'pointer',
            '&:hover:not(:disabled)': { background: t.vars.color.dangerSoft, color: t.vars.color.danger },
            '&:disabled': { cursor: 'not-allowed' },
          },
          '&[data-disabled]': { color: t.vars.color.textMuted },
        }),
      },
    },
    styles: {
      control: (t) => ({
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: t.vars.space[1],
        minHeight: 36,
        padding: `${t.vars.space[1]} ${t.vars.space[2]}`,
        border: `1px solid ${t.vars.color.border}`,
        borderRadius: t.vars.radius.md,
        background: t.vars.color.surface,
        fontSize: t.vars.font.md,
        color: t.vars.color.textMuted,
        cursor: 'text',
        transition: `border-color ${t.vars.duration.fast}, box-shadow ${t.vars.duration.fast}`,
        '&:hover': { borderColor: t.vars.color.textMuted },
        '&[data-focused]': {
          borderColor: t.vars.color.focus,
          boxShadow: `0 0 0 3px ${t.vars.color.accentSoft}`,
        },
        '&[data-error]': { borderColor: t.vars.color.danger },
        '&[data-error][data-focused]': { boxShadow: `0 0 0 3px ${t.vars.color.dangerSoft}` },
        '&[data-loading]::after': spinner(t),
        '&[data-disabled]': {
          borderColor: t.vars.color.border,
          background: t.vars.color.surfaceAlt,
          opacity: 0.6,
          cursor: 'not-allowed',
        },
      }),
      input: (t) => ({
        flex: '1 1 60px',
        width: 0,
        minWidth: 60,
        height: 24,
        padding: `0 ${t.vars.space[1]}`,
        border: 0,
        outline: 0,
        background: 'transparent',
        font: 'inherit',
        color: t.vars.color.text,
        textOverflow: 'ellipsis',
        '&::placeholder': { color: t.vars.color.textMuted, opacity: 1 },
        // the control carries the focus ring
        '&:focus-visible': { outline: 0 },
        '&:disabled': { cursor: 'not-allowed' },
      }),
      clear: iconButton,
      trigger: (t) => ({
        ...iconButton(t),
        '&::before': {
          content: '""',
          width: 6,
          height: 6,
          marginTop: -3,
          borderRight: '1.5px solid currentColor',
          borderBottom: '1.5px solid currentColor',
          transform: 'rotate(45deg)',
          transition: `transform ${t.vars.duration.fast}`,
        },
        '&[data-open]::before': { marginTop: 3, transform: 'rotate(225deg)' },
      }),
      popup: (t) => ({
        zIndex: 50,
        maxHeight: 260,
        overflowY: 'auto',
        padding: t.vars.space[1],
        border: `1px solid ${t.vars.color.border}`,
        borderRadius: t.vars.radius.md,
        background: t.vars.color.surface,
        boxShadow: t.vars.shadow.md,
        color: t.vars.color.text,
        transformOrigin: 'top center',
        '&[data-side="top"]': { transformOrigin: 'bottom center' },
        '&[data-open]': { animation: `${popIn} ${t.vars.duration.fast} ease-out` },
        '&[data-closed]': { animation: `${popOut} ${t.vars.duration.fast} ease-in forwards` },
        '@media (prefers-reduced-motion: reduce)': { '&[data-open], &[data-closed]': { animation: 'none' } },
      }),
      list: { listStyle: 'none', margin: 0, padding: 0 },
      option: (t) => ({
        display: 'flex',
        alignItems: 'center',
        gap: t.vars.space[2],
        padding: `6px ${t.vars.space[2]}`,
        borderRadius: t.vars.radius.sm,
        fontSize: t.vars.font.md,
        cursor: 'pointer',
        '&[data-highlighted]': { background: t.vars.color.accentSoft },
        '&[data-selected]': { fontWeight: 600 },
        '&[data-selected]::after': {
          content: '""',
          width: 5,
          height: 9,
          margin: '0 4px 2px auto',
          borderRight: `2px solid ${t.vars.color.accent}`,
          borderBottom: `2px solid ${t.vars.color.accent}`,
          transform: 'rotate(45deg)',
        },
        '&[data-disabled]': { color: t.vars.color.textMuted, opacity: 0.6, cursor: 'not-allowed' },
      }),
      loading: (t) => ({ ...message(t), '&::before': spinner(t) }),
      empty: message,
    },
  },
}
