import { Div, type DivProps, useProps } from '../../../system'
import { composeEventHandlers } from '../../../utils/compose-event-handlers'
import { useCalendarRootContext } from './context'

export type CalendarClearProps = DivProps<'button'>

export default function CalendarClear(props: CalendarClearProps) {
  const { onClick, ...rest } = useProps('Calendar', props, 'clear')
  const { clear } = useCalendarRootContext()

  return (
    <Div
      as="button"
      themeKey="Calendar"
      slot="clear"
      type="button"
      {...rest}
      onClick={composeEventHandlers(onClick, clear)}
    />
  )
}
