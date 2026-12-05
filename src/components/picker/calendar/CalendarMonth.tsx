import { Div, type DivProps, useProps } from '../../../system'
import { composeEventHandlers } from '../../../utils/compose-event-handlers'
import { capitalize } from '../utils'
import { useCalendarContext, useCalendarRootContext } from './context'

export type CalendarMonthState = {
  selected: boolean
}

export type CalendarMonthProps = DivProps<'button', CalendarMonthState> & {
  month: number
}

export default function CalendarMonth(props: CalendarMonthProps) {
  const { month, onClick, children, ...rest } = useProps('Calendar', props, 'month')
  const { locale, calendarViews } = useCalendarRootContext()
  const { visibleMonth, setVisibleMonth, setView, start, commit, restoreFocus } = useCalendarContext()
  const date = visibleMonth.month(month)
  const selected = !!start && start.year() === date.year() && start.month() === month

  const select = () => {
    setVisibleMonth(date)
    if (!calendarViews.includes('day')) return commit(date, 'month')
    restoreFocus.current = true
    setView('day')
  }

  return (
    <Div
      as="button"
      themeKey="Calendar"
      slot="month"
      state={{ selected }}
      type="button"
      role="gridcell"
      aria-selected={selected}
      data-date={date.format('YYYY-MM')}
      tabIndex={visibleMonth.month() === month ? 0 : -1}
      {...rest}
      onClick={composeEventHandlers(onClick, select)}
    >
      {children ?? capitalize(date.locale(locale).format('MMM'))}
    </Div>
  )
}
