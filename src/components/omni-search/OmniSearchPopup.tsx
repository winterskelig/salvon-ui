import { useEffect, useRef } from 'react'
import { useDismiss } from '../../hook/use-dismiss'
import { useFocusTrap } from '../../hook/use-focus-trap'
import { usePresence } from '../../hook/use-presence'
import { useScrollLock } from '../../hook/use-scroll-lock'
import { Div, type DivProps, Portal, useProps } from '../../system'
import { mergeRefs } from '../../utils/merge-refs'
import { useOmniSearchContext } from './context'

export type OmniSearchPopupState = {
  open: boolean
  closed: boolean
}

export type OmniSearchPopupProps = DivProps<'div', OmniSearchPopupState> & {
  container?: Element | null
}

export default function OmniSearchPopup(props: OmniSearchPopupProps) {
  const { container, ref, ...rest } = useProps('OmniSearch', props, 'popup')
  const { open, setOpen, triggerRef, inputRef } = useOmniSearchContext()
  const popupRef = useRef<HTMLElement>(null)
  const presence = usePresence(open)

  useDismiss({ enabled: open, inside: [popupRef, triggerRef], onDismiss: () => setOpen(false) })
  useFocusTrap(popupRef, open)
  useScrollLock(open)
  // must stay below useFocusTrap: the trap focuses the first tabbable, which is not always the input
  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open, inputRef])

  if (!presence.mounted) return null

  return (
    <Portal container={container}>
      <Div
        themeKey="OmniSearch"
        slot="popup"
        state={{ open, closed: !open }}
        base={{ position: 'fixed' }}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        {...rest}
        ref={mergeRefs(ref, popupRef, presence.ref)}
      />
    </Portal>
  )
}
