import { createContext } from 'react'
import { type Theme, createTheme } from './theme'

export type ThemeMode = {
  mode: string | undefined
  setMode: (mode: string) => void
  modes: string[]
}

// components work without a provider - they just get no tokens and no overrides
export const ThemeContext = createContext<Theme>(createTheme({ tokens: {} }))
export const ThemeModeContext = createContext<ThemeMode | null>(null)
