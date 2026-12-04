import type { CSSObject } from '@emotion/react'
import type { Theme } from '../system/theme'

type Falsy = false | null | undefined

export type ExFn<S = {}> = (theme: Theme, state: S) => CSSObject | Falsy

// value of the `ex` prop: style object, function of (theme, state), or a nested list of those
export type Ex<S = {}> = CSSObject | ExFn<S> | Falsy | readonly Ex<S>[]
