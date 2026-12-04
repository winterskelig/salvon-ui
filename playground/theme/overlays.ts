import type { Theme, ThemeComponents } from '@salvon/ui'
import { type CSSObject, keyframes } from '@salvon/ui/esixs'

const z = { backdrop: 1000, dialog: 1001, commandBackdrop: 1010, command: 1011, popup: 1100, tooltip: 1200 }

const fadeIn = keyframes({ from: { opacity: 0 } })
const fadeOut = keyframes({ to: { opacity: 0 } })
const popIn = keyframes({
  from: { opacity: 0, transform: 'translate(var(--from-x, 0), var(--from-y, 0)) scale(0.96)' },
})
const popOut = keyframes({
  to: { opacity: 0, transform: 'translate(var(--from-x, 0), var(--from-y, 0)) scale(0.96)' },
})
const riseIn = keyframes({ from: { opacity: 0, transform: 'translateY(8px) scale(0.97)' } })
const riseOut = keyframes({ to: { opacity: 0, transform: 'translateY(8px) scale(0.97)' } })
const slideIn = keyframes({ from: { transform: 'var(--slide-from)' } })
const slideOut = keyframes({ to: { transform: 'var(--slide-from)' } })

const reducedMotion = { '@media (prefers-reduced-motion: reduce)': { animationDuration: '1ms !important' } }

const button = (t: Theme): CSSObject => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: t.vars.space[2],
  minHeight: 32,
  padding: `0 ${t.vars.space[3]}`,
  border: `1px solid ${t.vars.color.border}`,
  borderRadius: t.vars.radius.md,
  background: t.vars.color.surface,
  color: t.vars.color.text,
  font: 'inherit',
  fontSize: t.vars.font.md,
  fontWeight: 500,
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  transition: `background ${t.vars.duration.fast}, border-color ${t.vars.duration.fast}, color ${t.vars.duration.fast}`,
  '&:hover, &[data-open]': { background: t.vars.color.surfaceAlt },
  '&:disabled': { opacity: 0.5, cursor: 'not-allowed' },
  '&[data-size="sm"]': { minHeight: 28, padding: `0 ${t.vars.space[2]}`, fontSize: t.vars.font.sm },
  '&[data-variant="primary"]': {
    background: t.vars.color.accent,
    borderColor: t.vars.color.accent,
    color: t.vars.color.accentText,
    '&:hover': { background: t.vars.color.accentHover, borderColor: t.vars.color.accentHover },
  },
  '&[data-variant="danger"]': {
    background: t.vars.color.danger,
    borderColor: t.vars.color.danger,
    color: t.vars.color.accentText,
    '&:hover': { filter: 'brightness(0.92)' },
  },
  '&[data-variant="icon"]': {
    width: 28,
    minHeight: 28,
    padding: 0,
    borderColor: 'transparent',
    background: 'transparent',
    color: t.vars.color.textMuted,
    '&:hover, &[data-open]': { background: t.vars.color.surfaceAlt, color: t.vars.color.text },
  },
})

const surface = (t: Theme): CSSObject => ({
  background: t.vars.color.surface,
  color: t.vars.color.text,
  border: `1px solid ${t.vars.color.border}`,
  fontSize: t.vars.font.md,
  outline: 'none',
})

// anchored popups: slide a few px away from the anchor, direction comes from the resolved side
const floating = (t: Theme): CSSObject => ({
  '&[data-side="top"]': { '--from-y': '4px', transformOrigin: 'bottom' },
  '&[data-side="bottom"]': { '--from-y': '-4px', transformOrigin: 'top' },
  '&[data-side="left"]': { '--from-x': '4px', transformOrigin: 'right' },
  '&[data-side="right"]': { '--from-x': '-4px', transformOrigin: 'left' },
  '&[data-open]': { animation: `${popIn} ${t.vars.duration.normal} ease-out` },
  '&[data-closed]': { animation: `${popOut} ${t.vars.duration.fast} ease-in forwards`, pointerEvents: 'none' },
  ...reducedMotion,
})

const backdrop = (zIndex: number) => (t: Theme): CSSObject => ({
  zIndex,
  background: t.vars.color.backdrop,
  '&[data-open]': { animation: `${fadeIn} ${t.vars.duration.normal} ease-out` },
  '&[data-closed]': { animation: `${fadeOut} ${t.vars.duration.normal} ease-in forwards` },
  ...reducedMotion,
})

const rise = (t: Theme): CSSObject => ({
  '&[data-open]': { animation: `${riseIn} ${t.vars.duration.normal} ease-out` },
  '&[data-closed]': { animation: `${riseOut} ${t.vars.duration.fast} ease-in forwards`, pointerEvents: 'none' },
  ...reducedMotion,
})

const dialogTitle = (t: Theme): CSSObject => ({ margin: 0, fontSize: t.vars.font.lg, fontWeight: 600 })

const dialogDescription = (t: Theme): CSSObject => ({
  margin: `${t.vars.space[1]} 0 0`,
  fontSize: t.vars.font.md,
  lineHeight: 1.5,
  color: t.vars.color.textMuted,
})

const menuItem = (t: Theme): CSSObject => ({
  display: 'flex',
  alignItems: 'center',
  gap: t.vars.space[2],
  padding: `6px ${t.vars.space[2]}`,
  borderRadius: t.vars.radius.sm,
  cursor: 'default',
  userSelect: 'none',
  outline: 'none',
  '&:focus': { background: t.vars.color.surfaceAlt },
  '&[data-disabled]': { color: t.vars.color.textMuted, opacity: 0.6, cursor: 'not-allowed' },
  '&[data-variant="danger"]': {
    color: t.vars.color.danger,
    '&:focus': { background: t.vars.color.dangerSoft },
  },
  '& [data-hint]': {
    marginLeft: 'auto',
    paddingLeft: t.vars.space[4],
    fontSize: t.vars.font.sm,
    color: t.vars.color.textMuted,
  },
})

const checkable = (mark: string) => (t: Theme): CSSObject => ({
  '&::before': { content: '""', flex: 'none', width: 14, textAlign: 'center', color: t.vars.color.accent },
  '&[data-checked]::before': { content: `"${mark}"` },
})

// the kit moves menu focus only by keyboard; following the pointer keeps a single highlighted row
const focusOnHover = {
  onPointerMove: (event: { currentTarget: HTMLElement }) => {
    const item = event.currentTarget
    if (item !== document.activeElement && !item.hasAttribute('aria-disabled')) item.focus({ preventScroll: true })
  },
}

const toastTone = {
  success: ['success', 'successSoft'],
  error: ['danger', 'dangerSoft'],
  warning: ['warning', 'warningSoft'],
  info: ['accent', 'accentSoft'],
} as const

export const components: ThemeComponents = {
  Popover: {
    slotProps: { popup: { offset: 8 } },
    styles: {
      trigger: button,
      close: button,
      popup: [
        surface,
        floating,
        (t) => ({
          zIndex: z.popup,
          maxWidth: 320,
          padding: t.vars.space[4],
          borderRadius: t.vars.radius.md,
          boxShadow: t.vars.shadow.md,
        }),
      ],
    },
  },

  Tooltip: {
    defaultProps: { delay: 400 },
    slotProps: { popup: { offset: 6 } },
    styles: {
      trigger: button,
      popup: [
        floating,
        (t) => ({
          zIndex: z.tooltip,
          maxWidth: 240,
          padding: `${t.vars.space[1]} ${t.vars.space[2]}`,
          borderRadius: t.vars.radius.sm,
          background: t.vars.color.text,
          color: t.vars.color.surface,
          fontSize: t.vars.font.sm,
          lineHeight: 1.4,
          '&[data-open]': { animationDuration: t.vars.duration.fast },
        }),
      ],
    },
  },

  Modal: {
    styles: {
      trigger: button,
      close: button,
      backdrop: backdrop(z.backdrop),
      title: dialogTitle,
      description: dialogDescription,
      popup: [
        surface,
        rise,
        (t) => ({
          zIndex: z.dialog,
          width: `min(440px, calc(100vw - ${t.vars.space[6]}))`,
          maxHeight: `calc(100vh - ${t.vars.space[6]})`,
          padding: t.vars.space[5],
          borderRadius: t.vars.radius.lg,
          boxShadow: t.vars.shadow.lg,
        }),
      ],
    },
  },

  Drawer: {
    styles: {
      trigger: button,
      close: button,
      backdrop: backdrop(z.backdrop),
      title: dialogTitle,
      description: dialogDescription,
      popup: [
        surface,
        (t) => ({
          zIndex: z.dialog,
          display: 'flex',
          flexDirection: 'column',
          gap: t.vars.space[4],
          padding: t.vars.space[5],
          border: 0,
          boxShadow: t.vars.shadow.lg,
          '&[data-side="left"], &[data-side="right"]': { width: `min(360px, calc(100vw - ${t.vars.space[6]}))` },
          '&[data-side="top"], &[data-side="bottom"]': { maxHeight: '80vh' },
          '&[data-side="left"]': { '--slide-from': 'translateX(-100%)', borderRight: `1px solid ${t.vars.color.border}` },
          '&[data-side="right"]': { '--slide-from': 'translateX(100%)', borderLeft: `1px solid ${t.vars.color.border}` },
          '&[data-side="top"]': { '--slide-from': 'translateY(-100%)', borderBottom: `1px solid ${t.vars.color.border}` },
          '&[data-side="bottom"]': { '--slide-from': 'translateY(100%)', borderTop: `1px solid ${t.vars.color.border}` },
          '&[data-open]': { animation: `${slideIn} ${t.vars.duration.normal} ease-out` },
          '&[data-closed]': { animation: `${slideOut} ${t.vars.duration.normal} ease-in forwards` },
          ...reducedMotion,
        }),
      ],
    },
  },

  Menu: {
    slotProps: {
      popup: { offset: 4 },
      item: focusOnHover,
      checkboxItem: focusOnHover,
      radioItem: focusOnHover,
    },
    styles: {
      trigger: button,
      popup: [
        surface,
        floating,
        (t) => ({
          zIndex: z.popup,
          minWidth: 200,
          padding: t.vars.space[1],
          borderRadius: t.vars.radius.md,
          boxShadow: t.vars.shadow.md,
        }),
      ],
      item: menuItem,
      checkboxItem: [menuItem, checkable('✓')],
      radioItem: [menuItem, checkable('●')],
      groupLabel: (t) => ({
        padding: `6px ${t.vars.space[2]} 2px`,
        fontSize: t.vars.font.sm,
        fontWeight: 600,
        color: t.vars.color.textMuted,
      }),
      separator: (t) => ({ height: 1, margin: `${t.vars.space[1]} 0`, background: t.vars.color.border }),
    },
  },

  ContextMenu: {
    styles: {
      trigger: (t) => ({
        display: 'grid',
        placeItems: 'center',
        minHeight: 120,
        padding: t.vars.space[4],
        border: `1px dashed ${t.vars.color.border}`,
        borderRadius: t.vars.radius.md,
        background: t.vars.color.surfaceAlt,
        color: t.vars.color.textMuted,
        fontSize: t.vars.font.md,
        textAlign: 'center',
        userSelect: 'none',
        transition: `border-color ${t.vars.duration.fast}, color ${t.vars.duration.fast}`,
        '&[data-open]': { borderColor: t.vars.color.accent, color: t.vars.color.text },
      }),
    },
  },

  Toast: {
    slotProps: {
      toaster: {
        position: 'bottom-right',
        icons: { success: '✓', error: '✕', warning: '!', info: 'i', close: '✕' },
      },
    },
    styles: {
      root: [
        surface,
        (t) => ({
          position: 'relative',
          overflow: 'hidden',
          display: 'grid',
          gridTemplateColumns: 'auto minmax(0, 1fr) auto auto',
          gridTemplateAreas: '"icon title action close" "icon description action close"',
          width: '100%',
          padding: t.vars.space[3],
          borderRadius: t.vars.radius.md,
          boxShadow: t.vars.shadow.md,
        }),
      ],
      icon: (t, { type }) => ({
        gridArea: 'icon',
        display: 'grid',
        placeItems: 'center',
        width: 20,
        height: 20,
        marginRight: t.vars.space[3],
        borderRadius: t.vars.radius.full,
        fontSize: t.vars.font.sm,
        fontWeight: 700,
        lineHeight: 1,
        color: type ? t.vars.color[toastTone[type][0]] : t.vars.color.textMuted,
        background: type ? t.vars.color[toastTone[type][1]] : t.vars.color.surfaceAlt,
      }),
      title: { gridArea: 'title', fontWeight: 600, lineHeight: '20px' },
      description: (t) => ({ gridArea: 'description', marginTop: 2, lineHeight: 1.4, color: t.vars.color.textMuted }),
      action: [
        button,
        (t) => ({
          gridArea: 'action',
          alignSelf: 'center',
          minHeight: 28,
          marginLeft: t.vars.space[3],
          padding: `0 ${t.vars.space[2]}`,
          fontSize: t.vars.font.sm,
        }),
      ],
      close: [
        button,
        (t) => ({
          gridArea: 'close',
          width: 20,
          minHeight: 20,
          marginLeft: t.vars.space[2],
          padding: 0,
          borderColor: 'transparent',
          background: 'transparent',
          color: t.vars.color.textMuted,
          fontSize: t.vars.font.sm,
          '&:hover': { color: t.vars.color.text },
        }),
      ],
      progress: (t, { type }) => ({
        position: 'absolute',
        inset: 'auto 0 0 0',
        height: 2,
        background: type ? t.vars.color[toastTone[type][0]] : t.vars.color.textMuted,
      }),
    },
  },

  OmniSearch: {
    styles: {
      trigger: [button, (t) => ({ justifyContent: 'space-between', minWidth: 260, color: t.vars.color.textMuted })],
      backdrop: backdrop(z.commandBackdrop),
      popup: [
        surface,
        rise,
        (t) => ({
          zIndex: z.command,
          inset: '12vh 0 auto',
          margin: '0 auto',
          width: `min(560px, calc(100vw - ${t.vars.space[6]}))`,
          overflow: 'hidden',
          borderRadius: t.vars.radius.lg,
          boxShadow: t.vars.shadow.lg,
        }),
      ],
      input: (t) => ({
        flex: 1,
        minWidth: 0,
        padding: `${t.vars.space[3]} ${t.vars.space[4]}`,
        border: 0,
        background: 'transparent',
        color: t.vars.color.text,
        font: 'inherit',
        fontSize: t.vars.font.lg,
        // the caret is the focus indicator, the popup has no other field
        '&, &:focus-visible': { outline: 'none' },
        '&::placeholder': { color: t.vars.color.textMuted },
      }),
      close: [
        button,
        (t) => ({
          minHeight: 24,
          marginRight: t.vars.space[3],
          padding: `0 6px`,
          borderRadius: t.vars.radius.sm,
          fontFamily: t.vars.font.mono,
          fontSize: t.vars.font.sm,
          color: t.vars.color.textMuted,
        }),
      ],
      list: (t) => ({
        maxHeight: 320,
        overflowY: 'auto',
        padding: t.vars.space[2],
        borderTop: `1px solid ${t.vars.color.border}`,
        '&:empty': { display: 'none' },
      }),
      groupLabel: (t) => ({
        padding: `${t.vars.space[2]} ${t.vars.space[2]} ${t.vars.space[1]}`,
        fontSize: t.vars.font.sm,
        fontWeight: 600,
        color: t.vars.color.textMuted,
      }),
      item: (t) => ({
        display: 'flex',
        alignItems: 'center',
        gap: t.vars.space[3],
        padding: t.vars.space[2],
        borderRadius: t.vars.radius.sm,
        cursor: 'pointer',
        '&[data-highlighted]': { background: t.vars.color.accentSoft },
        '& > svg': { flex: 'none', color: t.vars.color.textMuted },
      }),
      shortcut: (t) => ({ display: 'inline-flex', gap: t.vars.space[1], marginLeft: 'auto' }),
      kbd: (t) => ({
        minWidth: 20,
        padding: '1px 5px',
        border: `1px solid ${t.vars.color.border}`,
        borderRadius: t.vars.radius.sm,
        background: t.vars.color.surfaceAlt,
        color: t.vars.color.textMuted,
        fontFamily: t.vars.font.mono,
        fontSize: t.vars.font.sm,
        textAlign: 'center',
      }),
      loading: (t) => ({
        padding: `${t.vars.space[2]} ${t.vars.space[4]}`,
        fontSize: t.vars.font.sm,
        color: t.vars.color.textMuted,
      }),
      empty: (t) => ({
        padding: `${t.vars.space[6]} ${t.vars.space[4]}`,
        borderTop: `1px solid ${t.vars.color.border}`,
        textAlign: 'center',
        color: t.vars.color.textMuted,
      }),
      footer: (t) => ({
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: t.vars.space[3],
        padding: `${t.vars.space[2]} ${t.vars.space[4]}`,
        borderTop: `1px solid ${t.vars.color.border}`,
        background: t.vars.color.surfaceAlt,
        fontSize: t.vars.font.sm,
        color: t.vars.color.textMuted,
      }),
    },
  },
}
