import type { Dayjs } from 'dayjs'
import { useMemo, useRef, useState } from 'react'
import { Div, type DivProps, useProps } from '../../../system'
import { CalendarContext, type CalendarContextValue, useCalendarRootContext } from '../calendar/context'
import type { CalendarView } from '../types'
import { dayKey, useEvent } from '../utils'
import { useRangeCalendarContext } from './context'

export type RangeCalendarPanelState = {
  view: CalendarView
}

export type RangeCalendarPanelProps = DivProps<'div', RangeCalendarPanelState> & {
  offset?: number
}

export default function RangeCalendarPanel(props: RangeCalendarPanelProps) {
  const { offset = 0, ...rest } = useProps('RangeCalendar', props, 'panel')
  const { calendarViews } = useCalendarRootContext()
  const { range, leftMonth, setLeftMonth, selectDay } = useRangeCalendarContext()
  const [view, setView] = useState<CalendarView>(calendarViews.at(-1) ?? 'day')
  const restoreFocus = useRef(false)

  const setVisibleMonth = useEvent((month: Dayjs) => setLeftMonth(month.subtract(offset, 'month')))
  const commit = useEvent((date: Dayjs, unit: CalendarView) => selectDay(unit === 'day' ? date : date.startOf(unit)))
  const panel = useMemo<CalendarContextValue>(
    () => ({
      view,
      setView,
      visibleMonth: leftMonth.add(offset, 'month'),
      setVisibleMonth,
      start: range.start,
      startKey: range.start ? dayKey(range.start) : null,
      endKey: range.end ? dayKey(range.end) : null,
      range: true,
      commit,
      restoreFocus,
    }),
    [view, leftMonth, offset, range],
  )

  if (!calendarViews.length) return null

  return (
    <CalendarContext value={panel}>
      <Div themeKey="RangeCalendar" slot="panel" state={{ view }} {...rest} />
    </CalendarContext>
  )
}
