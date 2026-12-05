import { useContext } from 'react'
import { ThemeContext, ThemeModeContext } from './context'

export function useTheme() {
  return useContext(ThemeContext)
}

export function useThemeMode() {
  const themeMode = useContext(ThemeModeContext)
  if (!themeMode) throw new Error('useThemeMode must be used inside <ThemeProvider>')
  return themeMode
}
