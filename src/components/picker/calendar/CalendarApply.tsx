import { Div, type DivProps, useProps } from '../../../system'
import { composeEventHandlers } from '../../../utils/compose-event-handlers'
import { useCalendarRootContext } from './context'

export type CalendarApplyProps = DivProps<'button'>

export default function CalendarApply(props: CalendarApplyProps) {
  const { onClick, ...rest } = useProps('Calendar', props, 'apply')
  const { apply } = useCalendarRootContext()

  return (
    <Div
      as="button"
      themeKey="Calendar"
      slot="apply"
      type="button"
      {...rest}
      onClick={composeEventHandlers(onClick, apply)}
    />
  )
}
