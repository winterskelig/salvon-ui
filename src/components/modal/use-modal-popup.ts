import { useDismiss } from '../../hook/use-dismiss'
import { useFocusTrap } from '../../hook/use-focus-trap'
import { usePresence } from '../../hook/use-presence'
import { useScrollLock } from '../../hook/use-scroll-lock'
import { useModalContext } from './context'

export type ModalPopupOptions = {
  closeOnEscape?: boolean
  closeOnBackdropPress?: boolean
}

export function useModalPopup({ closeOnEscape = true, closeOnBackdropPress = true }: ModalPopupOptions) {
  const { themeKey, open, setOpen, dismissible, triggerRef, popupId, titleId, descriptionId } = useModalContext()
  const { mounted, ref } = usePresence<HTMLDivElement>(open)

  // the layer stays registered even when it cannot be dismissed, so Escape never falls through to an overlay below
  useDismiss({
    enabled: open,
    inside: [ref, triggerRef],
    onDismiss: (event) => {
      if (dismissible && (event.type === 'keydown' ? closeOnEscape : closeOnBackdropPress)) setOpen(false)
    },
  })
  useFocusTrap(ref, open)
  useScrollLock(mounted)

  return {
    mounted,
    ref,
    state: { open, closed: !open },
    popupProps: {
      themeKey,
      slot: 'popup',
      role: 'dialog',
      'aria-modal': true,
      'aria-labelledby': titleId,
      'aria-describedby': descriptionId,
      tabIndex: -1,
    },
    popupId,
  }
}
