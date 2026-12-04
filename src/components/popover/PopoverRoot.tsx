import { type ReactNode, useId, useRef } from 'react'
import { useControllableState } from '../../hook/use-controllable-state'
import { useProps } from '../../system'
import { PopoverContext } from './context'

export type PopoverRootProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  modal?: boolean
  children?: ReactNode
}

export default function PopoverRoot(props: PopoverRootProps) {
  const { open, defaultOpen = false, onOpenChange, modal = false, children } = useProps('Popover', props)
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const triggerRef = useRef<HTMLElement>(null)
  const popupId = useId()

  return <PopoverContext value={{ open: isOpen, setOpen, modal, triggerRef, popupId }}>{children}</PopoverContext>
}
