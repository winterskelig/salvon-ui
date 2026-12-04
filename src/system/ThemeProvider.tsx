import { type ReactNode, useLayoutEffect, useMemo } from 'react'
import { Global } from '../esixs'
import { useControllableState } from '../hook/use-controllable-state'
import { ThemeContext, ThemeModeContext } from './context'
import type { Theme, ThemeOf } from './theme'

export type ThemeProviderProps = {
  theme: ThemeOf<any>
  mode?: string
  defaultMode?: string
  onModeChange?: (mode: string) => void
  children?: ReactNode
}

export default function ThemeProvider({ theme, mode, defaultMode, onModeChange, children }: ThemeProviderProps) {
  const [current, setMode] = useControllableState<string | undefined>({
    value: mode,
    defaultValue: defaultMode ?? theme.defaultMode ?? theme.modes[0],
    onChange: onModeChange as (mode: string | undefined) => void,
  })

  // the mode lives only in this attribute - any subtree can opt into another mode by setting it itself
  const attr = `data-${theme.prefix}-mode`
  useLayoutEffect(() => {
    if (current) document.documentElement.setAttribute(attr, current)
    else document.documentElement.removeAttribute(attr)
  }, [attr, current])

  const themeMode = useMemo(() => ({ mode: current, setMode, modes: theme.modes }), [current, setMode, theme.modes])

  return (
    <ThemeContext value={theme as Theme}>
      <ThemeModeContext value={themeMode}>
        <Global styles={theme.globalStyles} />
        {children}
      </ThemeModeContext>
    </ThemeContext>
  )
}
