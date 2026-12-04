import type { CSSObject } from '@emotion/react'
import type { Theme } from '../system/theme'
import type { Ex } from './types'

// flattens `ex` into plain style objects, in order - later entries win
export function resolveEx<S>(ex: Ex<S>, theme: Theme, state: S, out: CSSObject[] = []): CSSObject[] {
  if (!ex) return out
  if (Array.isArray(ex)) {
    for (const item of ex) resolveEx(item, theme, state, out)
    return out
  }
  const style = typeof ex === 'function' ? ex(theme, state) : (ex as CSSObject)
  if (style) out.push(style)
  return out
}
