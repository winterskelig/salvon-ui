import { Div, type DivProps, useProps } from '../../../system'
import type { CalendarView } from '../types'
import { useCalendarContext, useCalendarRootContext } from './context'

export type CalendarHeaderState = {
  view: CalendarView
}

export type CalendarHeaderProps = DivProps<'div', CalendarHeaderState>

export default function CalendarHeader(props: CalendarHeaderProps) {
  const rest = useProps('Calendar', props, 'header')
  const { calendarViews } = useCalendarRootContext()
  const { view } = useCalendarContext()

  if (!calendarViews.length) return null

  return <Div themeKey="Calendar" slot="header" state={{ view }} {...rest} />
}
