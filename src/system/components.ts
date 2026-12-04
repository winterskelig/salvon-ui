import type { ToggleProps } from '../components/toggle'

// M maps slot name -> props of the part rendered in that slot
export type ComponentTheme<M extends { root: object }> = {
  defaultProps?: Partial<M['root']>
  slotProps?: { [K in Exclude<keyof M, 'root'>]?: Partial<M[K]> }
  styles?: { [K in keyof M]?: M[K] extends { ex?: infer E } ? E : never }
}

export interface ThemeComponents {
  Toggle?: ComponentTheme<{ root: ToggleProps }>
}
