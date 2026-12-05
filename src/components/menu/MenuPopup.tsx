import { type KeyboardEvent, useEffect, useRef } from 'react'
import { useDismiss } from '../../hook/use-dismiss'
import { type Placement, type Side, usePlacement } from '../../hook/use-placement'
import { usePresence } from '../../hook/use-presence'
import { useRovingFocus } from '../../hook/use-roving-focus'
import { Div, type DivProps, useProps } from '../../system'
import Portal from '../../system/Portal'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { mergeRefs } from '../../utils/merge-refs'
import { useMenuContext } from './context'

export type MenuPopupState = {
  open: boolean
  closed: boolean
  side: Side
}

export type MenuPopupProps = DivProps<'div', MenuPopupState> & {
  placement?: Placement
  offset?: number
}

const getItems = (popup: HTMLElement) =>
  Array.from(popup.querySelectorAll<HTMLElement>('[data-roving-item]:not([aria-disabled="true"])'))

export default function MenuPopup(props: MenuPopupProps) {
  const { placement = 'bottom-start', offset, ref, style, onKeyDown, ...rest } = useProps('Menu', props, 'popup')
  const { open, setOpen, triggerRef, anchorRef, focusLast, popupId } = useMenuContext()
  const popupRef = useRef<HTMLElement>(null)
  const previous = useRef<HTMLElement | null>(null)
  const typed = useRef({ text: '', at: 0 })
  const presence = usePresence(open)
  const position = usePlacement({ anchor: anchorRef, placement, offset })
  // tabStop off: the hook's tabindex effect runs once on mount, before this conditionally rendered popup exists
  const roving = useRovingFocus({ orientation: 'vertical', loop: false, tabStop: false })

  useDismiss({ enabled: open, inside: [popupRef, triggerRef], onDismiss: () => setOpen(false) })

  useEffect(() => {
    const popup = popupRef.current
    if (!open || !popup) return
    previous.current = document.activeElement as HTMLElement | null
    const items = getItems(popup)
    const first = (focusLast.current ? items.at(-1) : items[0]) ?? popup
    // the popup is not positioned yet in this commit, a scrolling focus would jump the page to it
    first.focus({ preventScroll: true })

    return () => {
      if (popup.contains(document.activeElement)) (triggerRef.current ?? previous.current)?.focus()
    }
  }, [open])

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const popup = event.currentTarget
    if (event.key === 'Tab') {
      // no preventDefault: focus goes back first, so the browser tabs on from the trigger and not from the portal
      ;(triggerRef.current ?? previous.current)?.focus()
      return setOpen(false)
    }
    if (event.target === popup && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault()
      return getItems(popup)
        .at(event.key === 'ArrowDown' ? 0 : -1)
        ?.focus()
    }
    roving.onKeyDown(event)

    if (event.key.length !== 1 || event.key === ' ' || event.ctrlKey || event.metaKey || event.altKey) return
    const now = Date.now()
    const text = (now - typed.current.at > 500 ? '' : typed.current.text) + event.key.toLowerCase()
    typed.current = { text, at: now }
    // the same letter repeated cycles through the items starting with it
    const query = /^(.)\1*$/.test(text) ? text[0] : text
    const items = getItems(popup)
    const from = items.indexOf(event.target as HTMLElement) + (query.length === 1 ? 1 : 0)
    items
      .slice(from)
      .concat(items.slice(0, from))
      .find((item) => item.textContent?.trim().toLowerCase().startsWith(query))
      ?.focus()
  }

  if (!presence.mounted) return null

  return (
    <Portal>
      <Div
        themeKey="Menu"
        slot="popup"
        state={{ open, closed: !open, side: position.side }}
        role="menu"
        tabIndex={-1}
        data-roving-group=""
        {...rest}
        id={popupId}
        ref={mergeRefs(ref, popupRef, presence.ref, position.popupRef)}
        style={{ ...position.styles, ...style }}
        onKeyDown={composeEventHandlers(onKeyDown, handleKeyDown)}
      />
    </Portal>
  )
}
