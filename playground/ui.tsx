import { Div, type DivProps } from '@salvon/ui'
import type { ReactNode } from 'react'

export function Row({ ex, ...props }: DivProps) {
  return <Div ex={[{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }, ex]} {...props} />
}

export function Stack({ ex, ...props }: DivProps) {
  return <Div ex={[{ display: 'flex', flexDirection: 'column', gap: 12 }, ex]} {...props} />
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <Div as="label" ex={(t) => ({ display: 'flex', flexDirection: 'column', gap: 6, fontSize: t.vars.font.md })}>
      <Div as="span" ex={(t) => ({ fontWeight: 600, color: t.vars.color.text })}>
        {label}
      </Div>
      {children}
      {hint && (
        <Div as="span" ex={(t) => ({ fontSize: t.vars.font.sm, color: t.vars.color.textMuted })}>
          {hint}
        </Div>
      )}
    </Div>
  )
}

export function Output({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Div
      ex={(t) => ({
        fontFamily: t.vars.font.mono,
        fontSize: t.vars.font.sm,
        color: t.vars.color.textMuted,
        background: t.vars.color.surfaceAlt,
        borderRadius: t.vars.radius.sm,
        padding: '6px 8px',
        alignSelf: 'flex-start',
      })}
    >
      {label}: {children}
    </Div>
  )
}
