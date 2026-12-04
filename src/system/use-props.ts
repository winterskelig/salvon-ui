import { useTheme } from './use-theme'

// merges theme defaults under the props of a part: `defaultProps` for root, `slotProps[slot]` for the rest
export function useProps<P extends object>(name: string, props: P, slot = 'root'): P {
  const component = (useTheme().components as Record<string, any>)[name]
  const defaults: Partial<P> | undefined = slot === 'root' ? component?.defaultProps : component?.slotProps?.[slot]
  if (!defaults) return props

  const merged = { ...defaults, ...props }
  // an explicit `undefined` prop must not shadow a theme default
  for (const key in defaults) if (merged[key] === undefined) merged[key] = defaults[key] as P[typeof key]
  return merged
}
