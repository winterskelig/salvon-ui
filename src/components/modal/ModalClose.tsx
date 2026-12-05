import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { useModalContext } from './context'

export type ModalCloseState = {
  disabled: boolean
}

export type ModalCloseProps = DivProps<'button', ModalCloseState>

export default function ModalClose(props: ModalCloseProps) {
  const { themeKey, setOpen, dismissible } = useModalContext()
  const { onClick, ...rest } = useProps(themeKey, props, 'close')
  const disabled = !dismissible || !!rest.disabled

  return (
    <Div
      as="button"
      themeKey={themeKey}
      slot="close"
      state={{ disabled }}
      type="button"
      {...rest}
      disabled={disabled}
      onClick={composeEventHandlers(onClick, () => setOpen(false))}
    />
  )
}
