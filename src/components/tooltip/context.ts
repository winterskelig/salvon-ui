import type { RefObject } from 'react'
import { createStrictContext } from '../../utils/create-strict-context'

export type TooltipContextValue = {
  open: boolean
  show: (immediate?: boolean) => void
  hide: (immediate?: boolean) => void
  triggerRef: RefObject<HTMLElement | null>
  popupId: string
}

export const [TooltipContext, useTooltipContext] = createStrictContext<TooltipContextValue>('Tooltip')
