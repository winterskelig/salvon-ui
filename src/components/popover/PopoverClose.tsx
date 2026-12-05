import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { usePopoverContext } from './context'

export type PopoverCloseProps = DivProps<'button'>

export default function PopoverClose(props: PopoverCloseProps) {
  const { onClick, ...rest } = useProps('Popover', props, 'close')
  const { setOpen } = usePopoverContext()

  return (
    <Div
      as="button"
      themeKey="Popover"
      slot="close"
      type="button"
      {...rest}
      onClick={composeEventHandlers(onClick, () => setOpen(false))}
    />
  )
}
