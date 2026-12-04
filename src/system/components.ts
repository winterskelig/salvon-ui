import type { ToggleProps } from '../components/toggle'

// M maps slot name -> props of the part rendered in that slot
export type ComponentTheme<M extends { root: object }> = {
  // defaults for the root part
  defaultProps?: Partial<M['root']>
  // defaults for the other parts
  slotProps?: { [K in Exclude<keyof M, 'root'>]?: Partial<M[K]> }
  styles?: { [K in keyof M]?: M[K] extends { ex?: infer E } ? E : never }
}

// every component registers its themable parts here
export interface ThemeComponents {
  Toggle?: ComponentTheme<{ root: ToggleProps }>
}
