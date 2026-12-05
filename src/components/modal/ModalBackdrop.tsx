import { usePresence } from '../../hook/use-presence'
import { Div, type DivProps, useProps } from '../../system'
import Portal from '../../system/Portal'
import { mergeRefs } from '../../utils/merge-refs'
import { useModalContext } from './context'

export type ModalBackdropState = {
  open: boolean
  closed: boolean
}

export type ModalBackdropProps = DivProps<'div', ModalBackdropState>

export default function ModalBackdrop(props: ModalBackdropProps) {
  const { themeKey, open } = useModalContext()
  const { ref, ...rest } = useProps(themeKey, props, 'backdrop')
  const presence = usePresence<HTMLDivElement>(open)

  if (!presence.mounted) return null

  return (
    <Portal>
      <Div
        themeKey={themeKey}
        slot="backdrop"
        state={{ open, closed: !open }}
        base={{ position: 'fixed', inset: 0 }}
        {...rest}
        ref={mergeRefs(ref, presence.ref)}
      />
    </Portal>
  )
}
