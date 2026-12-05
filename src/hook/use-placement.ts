import {
  type ReferenceType,
  autoUpdate,
  flip,
  offset as offsetBy,
  shift,
  useFloating,
} from '@floating-ui/react-dom'
import { type RefObject, useLayoutEffect } from 'react'

export type Side = 'top' | 'bottom' | 'left' | 'right'

export type Placement = Side | `${Side}-start` | `${Side}-end`

export function usePlacement({
  anchor,
  placement = 'bottom',
  offset = 0,
}: {
  anchor?: RefObject<ReferenceType | null>
  placement?: Placement
  offset?: number
} = {}) {
  const {
    refs,
    floatingStyles,
    placement: resolved,
  } = useFloating({
    placement,
    // left/top instead of transform, so the popup's own transform stays free for consumer animations
    transform: false,
    middleware: [offsetBy(offset), flip(), shift()],
    whileElementsMounted: autoUpdate,
  })

  useLayoutEffect(() => {
    if (anchor) refs.setReference(anchor.current)
  })

  return {
    anchorRef: refs.setReference,
    popupRef: refs.setFloating,
    styles: floatingStyles,
    side: resolved.split('-')[0] as Side,
  }
}
