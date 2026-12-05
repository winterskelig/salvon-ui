import { Div, type DivProps, useProps } from '../../../system'
import { composeEventHandlers } from '../../../utils/compose-event-handlers'
import { useCalendarContext, useCalendarRootContext } from './context'

export type CalendarYearState = {
  selected: boolean
  current: boolean
}

export type CalendarYearProps = DivProps<'button', CalendarYearState> & {
  year: number
}

export default function CalendarYear(props: CalendarYearProps) {
  const { year, onClick, children, ...rest } = useProps('Calendar', props, 'year')
  const { calendarViews } = useCalendarRootContext()
  const { visibleMonth, setVisibleMonth, setView, start, commit, restoreFocus } = useCalendarContext()
  const date = visibleMonth.year(year)
  const selected = start?.year() === year
  const current = visibleMonth.year() === year

  const select = () => {
    setVisibleMonth(date)
    const next = (['month', 'day'] as const).find((v) => calendarViews.includes(v))
    if (!next) return commit(date, 'year')
    restoreFocus.current = true
    setView(next)
  }

  return (
    <Div
      as="button"
      themeKey="Calendar"
      slot="year"
      state={{ selected, current }}
      type="button"
      role="gridcell"
      aria-selected={selected}
      data-date={year}
      tabIndex={current ? 0 : -1}
      {...rest}
      onClick={composeEventHandlers(onClick, select)}
    >
      {children ?? year}
    </Div>
  )
}
