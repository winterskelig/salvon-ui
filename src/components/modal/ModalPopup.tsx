import { Div, type DivProps, useProps } from '../../system'
import Portal from '../../system/Portal'
import { mergeRefs } from '../../utils/merge-refs'
import { type ModalPopupOptions, useModalPopup } from './use-modal-popup'

export type ModalPopupState = {
  open: boolean
  closed: boolean
}

export type ModalPopupProps = DivProps<'div', ModalPopupState> & ModalPopupOptions

export default function ModalPopup(props: ModalPopupProps) {
  const { closeOnEscape, closeOnBackdropPress, ref, ...rest } = useProps('Modal', props, 'popup')
  const popup = useModalPopup({ closeOnEscape, closeOnBackdropPress })

  if (!popup.mounted) return null

  return (
    <Portal>
      <Div
        {...popup.popupProps}
        state={popup.state}
        // margin auto centers without a transform, which stays free for consumer animations
        base={{
          position: 'fixed',
          inset: 0,
          margin: 'auto',
          width: 'fit-content',
          height: 'fit-content',
          maxWidth: '100%',
          maxHeight: '100%',
          overflow: 'auto',
        }}
        {...rest}
        id={popup.popupId}
        ref={mergeRefs(ref, popup.ref)}
      />
    </Portal>
  )
}
