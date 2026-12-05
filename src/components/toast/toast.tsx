import type { MouseEvent, ReactElement, ReactNode } from 'react'
import { type ExternalToast, toast as sonner } from 'sonner'
import type { ToastType } from './context'
import ToastAction from './ToastAction'
import ToastClose from './ToastClose'
import ToastDescription from './ToastDescription'
import ToastIcon from './ToastIcon'
import ToastProgress from './ToastProgress'
import ToastRoot from './ToastRoot'
import ToastTitle from './ToastTitle'

export type ToastOptions = {
  id?: string | number
  icon?: ReactNode
  duration?: number
  action?: {
    label: ReactNode
    onClick: (event: MouseEvent<HTMLButtonElement>) => void
  }
}

// sonner never auto-closes our toasts, the timer lives in ToastRoot so the progress bar can follow it
const show = (type: ToastType | undefined, title: ReactNode, description?: ReactNode, options: ToastOptions = {}) =>
  sonner.custom(
    (toastId) => (
      <ToastRoot toastId={toastId} type={type} duration={options.duration}>
        <ToastIcon>{options.icon}</ToastIcon>
        <ToastTitle>{title}</ToastTitle>
        {description != null && <ToastDescription>{description}</ToastDescription>}
        {options.action && <ToastAction onClick={options.action.onClick}>{options.action.label}</ToastAction>}
        <ToastClose />
        <ToastProgress />
      </ToastRoot>
    ),
    { id: options.id, duration: Infinity },
  )

const preset = (type: ToastType) => (title: ReactNode, description?: ReactNode, options?: ToastOptions) =>
  show(type, title, description, options)

export const toast = Object.assign(
  (title: ReactNode, description?: ReactNode, options?: ToastOptions) => show(undefined, title, description, options),
  {
    success: preset('success'),
    error: preset('error'),
    warning: preset('warning'),
    info: preset('info'),
    custom: (render: (id: string | number) => ReactElement, options?: ExternalToast) =>
      sonner.custom(render, { duration: Infinity, ...options }),
    dismiss: (id?: string | number) => sonner.dismiss(id),
  },
)
