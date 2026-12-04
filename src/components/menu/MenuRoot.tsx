import { type ReactNode, useId, useRef } from 'react'
import { useControllableState } from '../../hook/use-controllable-state'
import { useProps } from '../../system'
import { MenuContext } from './context'

export type MenuRootProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children?: ReactNode
}

export default function MenuRoot(props: MenuRootProps) {
  const { open, defaultOpen = false, onOpenChange, children } = useProps('Menu', props)
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const triggerRef = useRef<HTMLElement>(null)
  const focusLast = useRef(false)
  const popupId = useId()

  return (
    <MenuContext value={{ open: isOpen, setOpen, triggerRef, anchorRef: triggerRef, focusLast, popupId }}>
      {children}
    </MenuContext>
  )
}
