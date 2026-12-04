import { type RefObject, useId, useRef, useState } from 'react'
import { useControllableState } from '../../hook/use-controllable-state'
import { createStrictContext } from '../../utils/create-strict-context'
import type { ModalRootProps } from './ModalRoot'

export type ModalContextValue = {
  themeKey: 'Modal' | 'Drawer'
  open: boolean
  setOpen: (open: boolean) => void
  dismissible: boolean
  triggerRef: RefObject<HTMLElement | null>
  popupId: string
  titleId?: string
  setTitleId: (id: string | undefined) => void
  descriptionId?: string
  setDescriptionId: (id: string | undefined) => void
}

export const [ModalContext, useModalContext] = createStrictContext<ModalContextValue>('Modal')

export function useModalRoot(
  themeKey: ModalContextValue['themeKey'],
  { open, defaultOpen = false, onOpenChange, dismissible = true }: ModalRootProps,
): ModalContextValue {
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const triggerRef = useRef<HTMLElement>(null)
  const popupId = useId()
  const [titleId, setTitleId] = useState<string>()
  const [descriptionId, setDescriptionId] = useState<string>()

  return {
    themeKey,
    open: isOpen,
    setOpen,
    dismissible,
    triggerRef,
    popupId,
    titleId,
    setTitleId,
    descriptionId,
    setDescriptionId,
  }
}
