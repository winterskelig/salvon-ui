import { useContext } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { ToasterContext, useToastContext } from './context'

export type ToastCloseProps = DivProps<'button'>

export default function ToastClose(props: ToastCloseProps) {
  const { close } = useToastContext()
  const { icons } = useContext(ToasterContext)
  const { children = icons.close, onClick, ...rest } = useProps('Toast', props, 'close')

  return (
    <Div
      as="button"
      themeKey="Toast"
      slot="close"
      type="button"
      aria-label="Close"
      {...rest}
      onClick={composeEventHandlers(onClick, close)}
    >
      {children}
    </Div>
  )
}
