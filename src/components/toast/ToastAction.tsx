import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { useToastContext } from './context'

export type ToastActionProps = DivProps<'button'>

export default function ToastAction(props: ToastActionProps) {
  const { close } = useToastContext()
  const { onClick, ...rest } = useProps('Toast', props, 'action')

  return (
    <Div
      as="button"
      themeKey="Toast"
      slot="action"
      type="button"
      {...rest}
      onClick={composeEventHandlers(onClick, close)}
    />
  )
}
