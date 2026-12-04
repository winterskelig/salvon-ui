import type { CSSObject } from '@emotion/react'
import type { ThemeComponents } from './components'

export type Tokens = { [key: string]: string | number | Tokens }

type DeepPartial<T> = { [K in keyof T]?: T[K] extends Tokens ? DeepPartial<T[K]> : T[K] }

// same shape as tokens, every leaf is a `var(--prefix-path)` reference
export type Vars<T> = { [K in keyof T]: T[K] extends Tokens ? Vars<T[K]> : string }

export type ThemeOptions<T extends Tokens, M extends string> = {
  // css variable prefix, `sv` gives `--sv-color-accent`
  prefix?: string
  tokens: T
  // freely named modes (light, dark, high-contrast...), each overrides only the tokens it changes
  modes?: Record<M, DeepPartial<NoInfer<T>>>
  defaultMode?: NoInfer<M>
  components?: ThemeComponents
}

export type ThemeOf<T extends Tokens> = {
  prefix: string
  tokens: T
  vars: Vars<T>
  modes: string[]
  defaultMode?: string
  globalStyles: CSSObject
  components: ThemeComponents
}

/**
 * Augment to get typed `theme.vars` in `ex` callbacks:
 * declare module '@salvon/ui' { interface Register { tokens: typeof tokens } }
 */
export interface Register {}

export type Theme = Register extends { tokens: infer T extends Tokens }
  ? ThemeOf<T>
  : Omit<ThemeOf<Tokens>, 'tokens' | 'vars'> & { tokens: any; vars: any }

function flatten(tokens: Tokens, path: string, vars: Record<string, string | number>) {
  const refs: Record<string, unknown> = {}
  for (const key in tokens) {
    const value = tokens[key]
    const name = `${path}-${key}`
    if (typeof value === 'object') refs[key] = flatten(value, name, vars)
    else if (value !== undefined) {
      vars[`--${name}`] = value
      refs[key] = `var(--${name})`
    }
  }
  return refs
}

export function createTheme<T extends Tokens, M extends string = never>(options: ThemeOptions<T, M>): ThemeOf<T> {
  const { prefix = 'sv', tokens, modes, defaultMode, components = {} } = options

  const root: Record<string, string | number> = {}
  const vars = flatten(tokens, prefix, root) as Vars<T>

  // modes are emitted once as attribute selectors, so switching a mode never re-renders components
  const globalStyles: CSSObject = { ':root': root }
  for (const mode in modes) {
    const overrides: Record<string, string | number> = {}
    flatten(modes[mode] as Tokens, prefix, overrides)
    globalStyles[`[data-${prefix}-mode="${mode}"]`] = overrides
  }

  return { prefix, tokens, vars, modes: Object.keys(modes ?? {}), defaultMode, globalStyles, components }
}
