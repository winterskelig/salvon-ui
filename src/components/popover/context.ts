import type { RefObject } from 'react'
import { createStrictContext } from '../../utils/create-strict-context'

export type PopoverContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
  modal: boolean
  triggerRef: RefObject<HTMLElement | null>
  popupId: string
}

export const [PopoverContext, usePopoverContext] = createStrictContext<PopoverContextValue>('Popover')
