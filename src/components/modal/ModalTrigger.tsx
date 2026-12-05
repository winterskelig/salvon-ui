import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { mergeRefs } from '../../utils/merge-refs'
import { useModalContext } from './context'

export type ModalTriggerState = {
  open: boolean
}

export type ModalTriggerProps = DivProps<'button', ModalTriggerState>

export default function ModalTrigger(props: ModalTriggerProps) {
  const { themeKey, open, setOpen, triggerRef, popupId } = useModalContext()
  const { ref, onClick, ...rest } = useProps(themeKey, props, 'trigger')

  return (
    <Div
      as="button"
      themeKey={themeKey}
      slot="trigger"
      state={{ open }}
      type="button"
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={open ? popupId : undefined}
      {...rest}
      ref={mergeRefs(ref, triggerRef)}
      onClick={composeEventHandlers(onClick, () => setOpen(true))}
    />
  )
}
