import type { Dayjs } from 'dayjs'
import { Div, type DivProps, useProps } from '../../../system'
import { composeEventHandlers } from '../../../utils/compose-event-handlers'
import { useCalendarRootContext } from './context'

export type CalendarQuickActionProps = Omit<DivProps<'button'>, 'value'> & {
  value: (current: Dayjs | null) => Dayjs
}

export default function CalendarQuickAction(props: CalendarQuickActionProps) {
  const { value, onClick, ...rest } = useProps('Calendar', props, 'quickAction')
  const { calendarViews, quickAction } = useCalendarRootContext()

  if (!calendarViews.length) return null

  return (
    <Div
      as="button"
      themeKey="Calendar"
      slot="quickAction"
      type="button"
      {...rest}
      onClick={composeEventHandlers(onClick, () => quickAction?.(value))}
    />
  )
}
