import type { ReferenceType } from '@floating-ui/react-dom'
import { type ReactNode, useId, useRef } from 'react'
import { useControllableState } from '../../hook/use-controllable-state'
import { useProps } from '../../system'
import { MenuContext } from '../menu/context'
import { ContextMenuContext } from './context'

export type ContextMenuRootProps = {
  onOpenChange?: (open: boolean) => void
  children?: ReactNode
}

export default function ContextMenuRoot(props: ContextMenuRootProps) {
  const { onOpenChange, children } = useProps('ContextMenu', props)
  const [open, setOpen] = useControllableState({ defaultValue: false, onChange: onOpenChange })
  // stays empty: the area must not count as "inside" for dismiss, and focus returns to whatever had it before
  const triggerRef = useRef<HTMLElement>(null)
  const anchorRef = useRef<ReferenceType>(null)
  const focusLast = useRef(false)
  const popupId = useId()

  function openAt(x: number, y: number) {
    anchorRef.current = {
      getBoundingClientRect: () => ({ x, y, width: 0, height: 0, top: y, left: x, right: x, bottom: y }),
    }
    setOpen(true)
  }

  return (
    <ContextMenuContext value={{ open, openAt }}>
      <MenuContext value={{ open, setOpen, triggerRef, anchorRef, focusLast, popupId }}>{children}</MenuContext>
    </ContextMenuContext>
  )
}
