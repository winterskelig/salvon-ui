import { createContext } from 'react'

export type ToggleGroupContextValue = {
  value: string[]
  setPressed: (value: string, pressed: boolean) => void
  disabled: boolean
}

export const ToggleGroupContext = createContext<ToggleGroupContextValue | null>(null)
