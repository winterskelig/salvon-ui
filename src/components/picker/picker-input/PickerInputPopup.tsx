import { useEffect, useRef } from 'react'
import { useDismiss } from '../../../hook/use-dismiss'
import { useFocusTrap } from '../../../hook/use-focus-trap'
import { type Placement, type Side, usePlacement } from '../../../hook/use-placement'
import { usePresence } from '../../../hook/use-presence'
import { Div, type DivProps, useProps } from '../../../system'
import Portal from '../../../system/Portal'
import { mergeRefs } from '../../../utils/merge-refs'
import { usePickerInputContext } from './context'

export type PickerInputPopupState = {
  open: boolean
  closed: boolean
  side: Side
}

export type PickerInputPopupProps = DivProps<'div', PickerInputPopupState> & {
  placement?: Placement
  offset?: number
}

export default function PickerInputPopup(props: PickerInputPopupProps) {
  const { themeKey, open, setOpen, anchorRef, triggerRef, popupId } = usePickerInputContext()
  const { placement = 'bottom-end', offset, ref, style, ...rest } = useProps(themeKey, props, 'popup')
  const popupRef = useRef<HTMLDivElement>(null)
  const presence = usePresence<HTMLDivElement>(open)
  const position = usePlacement({ anchor: anchorRef, placement, offset })

  useDismiss({ enabled: open, inside: [popupRef, triggerRef], onDismiss: () => setOpen(false) })
  useFocusTrap(popupRef, open)
  // must stay below useFocusTrap: the trap focuses the first tabbable, the date picker pattern wants the grid
  useEffect(() => {
    if (open) popupRef.current?.querySelector<HTMLElement>('[role="grid"] [tabindex="0"]')?.focus({ preventScroll: true })
  }, [open])

  if (!presence.mounted) return null

  return (
    <Portal>
      <Div
        themeKey={themeKey}
        slot="popup"
        state={{ open, closed: !open, side: position.side }}
        role="dialog"
        tabIndex={-1}
        {...rest}
        id={popupId}
        ref={mergeRefs(ref, popupRef, presence.ref, position.popupRef)}
        style={{ ...position.styles, ...style }}
      />
    </Portal>
  )
}
