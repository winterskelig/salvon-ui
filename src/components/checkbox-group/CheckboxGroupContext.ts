import { createContext } from 'react'

export type CheckboxGroupContextValue = {
  value: string[]
  toggle: (item: string) => void
  disabled: boolean
  name?: string
}

export const CheckboxGroupContext = createContext<CheckboxGroupContextValue | null>(null)
