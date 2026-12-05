import dayjs, { type Dayjs } from 'dayjs'
import { Fragment, type KeyboardEvent, type ReactNode, useMemo } from 'react'
import { Div, type DivProps, useProps } from '../../../system'
import { composeEventHandlers } from '../../../utils/compose-event-handlers'
import { mergeRefs } from '../../../utils/merge-refs'
import { capitalize, dayKey, monthWeeks } from '../utils'
import CalendarDay from './CalendarDay'
import CalendarWeekday from './CalendarWeekday'
import { useCalendarContext, useCalendarRootContext } from './context'
import { useGridFocus } from './use-grid-focus'

export type CalendarDayGridProps = DivProps<'div'> & {
  renderDay?: (date: Dayjs) => ReactNode
}

export default function CalendarDayGrid(props: CalendarDayGridProps) {
  const { renderDay, ref, onKeyDown, ...rest } = useProps('Calendar', props, 'dayGrid')
  const { locale, calendarViews, minDate, maxDate, hideOutsideDays, store } = useCalendarRootContext()
  const { view, visibleMonth, setVisibleMonth } = useCalendarContext()
  const { ref: gridRef, focusCell } = useGridFocus()
  const weeks = useMemo(() => monthWeeks(visibleMonth), [visibleMonth.valueOf()])
  const weekdays = useMemo(() => {
    const monday = dayjs().locale(locale).day(1)
    return Array.from({ length: 7 }, (_, i) => monday.add(i, 'day'))
  }, [locale])

  if (view !== 'day' || !calendarViews.includes('day')) return null

  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const cell = (event.target as HTMLElement).closest<HTMLElement>('[data-date]')
    if (!cell) return
    const from = dayjs(cell.dataset.date)
    const weekday = (from.day() + 6) % 7
    const unit = event.shiftKey ? 'year' : 'month'
    let to: Dayjs
    if (event.key === 'ArrowLeft') to = from.subtract(1, 'day')
    else if (event.key === 'ArrowRight') to = from.add(1, 'day')
    else if (event.key === 'ArrowUp') to = from.subtract(7, 'day')
    else if (event.key === 'ArrowDown') to = from.add(7, 'day')
    else if (event.key === 'Home') to = from.subtract(weekday, 'day')
    else if (event.key === 'End') to = from.add(6 - weekday, 'day')
    else if (event.key === 'PageUp') to = from.subtract(1, unit)
    else if (event.key === 'PageDown') to = from.add(1, unit)
    else return

    event.preventDefault()
    if (minDate && to.isBefore(minDate, 'day')) to = minDate
    if (maxDate && to.isAfter(maxDate, 'day')) to = maxDate
    store.set({ focused: dayKey(to) })
    if (!to.isSame(visibleMonth, 'month')) setVisibleMonth(to.startOf('month'))
    focusCell(to.format('YYYY-MM-DD'))
  }

  return (
    <Div
      themeKey="Calendar"
      slot="dayGrid"
      base={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}
      role="grid"
      aria-label={capitalize(visibleMonth.locale(locale).format('MMMM YYYY'))}
      {...rest}
      ref={mergeRefs(ref, gridRef)}
      onKeyDown={composeEventHandlers(onKeyDown, move)}
    >
      <Div role="row" style={{ display: 'contents' }}>
        {weekdays.map((day, i) => (
          <CalendarWeekday key={i} aria-label={day.format('dddd')}>
            {day.format('dd')}
          </CalendarWeekday>
        ))}
      </Div>
      {weeks.map((week) => (
        <Div key={week[0].valueOf()} role="row" style={{ display: 'contents' }}>
          {week.map((date) =>
            hideOutsideDays && date.month() !== visibleMonth.month() ? (
              <Div key={date.valueOf()} role="gridcell" />
            ) : renderDay ? (
              <Fragment key={date.valueOf()}>{renderDay(date)}</Fragment>
            ) : (
              <CalendarDay key={date.valueOf()} date={date} />
            ),
          )}
        </Div>
      ))}
    </Div>
  )
}
