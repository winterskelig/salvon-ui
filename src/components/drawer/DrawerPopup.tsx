import type { CSSObject } from '../../esixs'
import { Div, type DivProps, useProps } from '../../system'
import Portal from '../../system/Portal'
import { mergeRefs } from '../../utils/merge-refs'
import { type ModalPopupOptions, useModalPopup } from '../modal/use-modal-popup'

export type DrawerSide = 'left' | 'right' | 'top' | 'bottom'

export type DrawerPopupState = {
  open: boolean
  closed: boolean
  side: DrawerSide
}

export type DrawerPopupProps = DivProps<'div', DrawerPopupState> &
  ModalPopupOptions & {
    side?: DrawerSide
  }

const pinned: Record<DrawerSide, CSSObject> = {
  left: { top: 0, bottom: 0, left: 0 },
  right: { top: 0, bottom: 0, right: 0 },
  top: { top: 0, left: 0, right: 0 },
  bottom: { bottom: 0, left: 0, right: 0 },
}

export default function DrawerPopup(props: DrawerPopupProps) {
  const { side = 'right', closeOnEscape, closeOnBackdropPress, ref, ...rest } = useProps('Drawer', props, 'popup')
  const popup = useModalPopup({ closeOnEscape, closeOnBackdropPress })

  if (!popup.mounted) return null

  return (
    <Portal>
      <Div
        {...popup.popupProps}
        state={{ ...popup.state, side }}
        base={{ position: 'fixed', maxWidth: '100%', maxHeight: '100%', overflow: 'auto', ...pinned[side] }}
        {...rest}
        id={popup.popupId}
        ref={mergeRefs(ref, popup.ref)}
      />
    </Portal>
  )
}
