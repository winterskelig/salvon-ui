import { type ReactNode, useEffect, useId, useRef } from 'react'
import { useControllableState } from '../../hook/use-controllable-state'
import { useDismiss } from '../../hook/use-dismiss'
import { useProps } from '../../system'
import { TooltipContext } from './context'

export type TooltipRootProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  delay?: number
  children?: ReactNode
}

export default function TooltipRoot(props: TooltipRootProps) {
  const { open, defaultOpen = false, onOpenChange, delay = 600, children } = useProps('Tooltip', props)
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const triggerRef = useRef<HTMLElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const popupId = useId()

  function show(immediate = false) {
    clearTimeout(timer.current)
    if (isOpen) return
    if (immediate || delay <= 0) setOpen(true)
    else timer.current = setTimeout(() => setOpen(true), delay)
  }

  function hide(immediate = false) {
    clearTimeout(timer.current)
    if (!isOpen) return
    if (immediate) setOpen(false)
    // grace period for the pointer to travel from the trigger onto the popup
    else timer.current = setTimeout(() => setOpen(false), 150)
  }

  useEffect(() => () => clearTimeout(timer.current), [])
  useDismiss({ enabled: isOpen, onDismiss: () => hide(true) })

  return <TooltipContext value={{ open: isOpen, show, hide, triggerRef, popupId }}>{children}</TooltipContext>
}
