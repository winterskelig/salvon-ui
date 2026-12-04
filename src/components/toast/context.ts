import { createContext, type ReactNode } from 'react'
import { createStrictContext } from '../../utils/create-strict-context'

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export type ToasterIcons = Partial<Record<ToastType | 'close', ReactNode>>

type ToasterContextValue = {
  duration: number
  icons: ToasterIcons
}

type ToastContextValue = {
  type: ToastType | undefined
  duration: number
  paused: boolean
  close: () => void
}

export const ToasterContext = createContext<ToasterContextValue>({ duration: 5000, icons: {} })

export const [ToastContext, useToastContext] = createStrictContext<ToastContextValue>('Toast')
