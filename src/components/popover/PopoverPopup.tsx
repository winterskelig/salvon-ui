import { type KeyboardEvent, useEffect } from 'react'
import { useDismiss } from '../../hook/use-dismiss'
import { tabbable, useFocusTrap } from '../../hook/use-focus-trap'
import { type Placement, type Side, usePlacement } from '../../hook/use-placement'
import { usePresence } from '../../hook/use-presence'
import { Div, type DivProps, Portal, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { mergeRefs } from '../../utils/merge-refs'
import { usePopoverContext } from './context'

export type PopoverPopupState = {
  open: boolean
  closed: boolean
  side: Side
}

export type PopoverPopupProps = DivProps<'div', PopoverPopupState> & {
  placement?: Placement
  offset?: number
  container?: Element | null
}

export default function PopoverPopup(props: PopoverPopupProps) {
  const { placement, offset, container, ref, style, onKeyDown, ...rest } = useProps('Popover', props, 'popup')
  const { open, setOpen, modal, triggerRef, popupId } = usePopoverContext()
  const presence = usePresence(open)
  const position = usePlacement({ anchor: triggerRef, placement, offset })

  useDismiss({ enabled: open, inside: [presence.ref, triggerRef], onDismiss: () => setOpen(false) })
  useFocusTrap(presence.ref, open && modal)

  useEffect(() => {
    const popup = presence.ref.current
    if (!open || modal || !popup) return
    if (!popup.contains(document.activeElement)) (popup.querySelector<HTMLElement>(tabbable) ?? popup).focus({ preventScroll: true })

    return () => {
      // focus that already moved elsewhere (outside press on another control) is left alone
      const active = document.activeElement
      if (popup.contains(active) || active === document.body) triggerRef.current?.focus()
    }
  }, [open, modal])

  function closeOnTabOut(event: KeyboardEvent<HTMLDivElement>) {
    if (modal || event.key !== 'Tab') return
    const popup = event.currentTarget
    const list = [...popup.querySelectorAll<HTMLElement>(tabbable)]
    const active = document.activeElement
    const edge = event.shiftKey ? list[0] : list.at(-1)
    // activeElement instead of event.target: keydown from a nested portalled popup bubbles here through React
    if (active !== edge && !(active === popup && (event.shiftKey || !list.length))) return
    event.preventDefault()
    setOpen(false)
  }

  if (!presence.mounted) return null

  return (
    <Portal container={container}>
      <Div
        themeKey="Popover"
        slot="popup"
        state={{ open, closed: !open, side: position.side }}
        role="dialog"
        aria-modal={modal || undefined}
        tabIndex={-1}
        {...rest}
        id={popupId}
        ref={mergeRefs(ref, presence.ref, position.popupRef)}
        style={{ ...position.styles, ...style }}
        onKeyDown={composeEventHandlers(onKeyDown, closeOnTabOut)}
      />
    </Portal>
  )
}
