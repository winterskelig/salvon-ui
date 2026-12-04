import dayjs, { type Dayjs } from 'dayjs'
import { useMemo, useState } from 'react'
import { useControllableState } from '../../../hook/use-controllable-state'
import { Div, type DivProps, useProps } from '../../../system'
import { CalendarRootContext, type CalendarRootContextValue } from '../calendar/context'
import type { DateRange, PickerCalendarView, RangeEndpoint } from '../types'
import { EMPTY_RANGE, createDayStore, dayKey, splitViews, summaryTimeFormat, useEvent } from '../utils'
import { RangeCalendarContext, type RangeCalendarContextValue } from './context'

const DEFAULT_VIEWS: PickerCalendarView[] = ['year', 'month', 'day']

export type RangeCalendarRootProps = Omit<DivProps<'div'>, 'defaultValue'> & {
  value?: DateRange | null
  defaultValue?: DateRange | null
  onValueChange?: (value: DateRange, formattedValue: { start: string; end: string }) => void
  onApply?: (value: DateRange, auto?: boolean) => void
  onClear?: () => void
  applyOnRangeComplete?: boolean
  minDate?: Dayjs
  maxDate?: Dayjs
  locale?: string
  format?: string
  views?: PickerCalendarView[]
  hourCycle?: 12 | 24
  hideOutsideDays?: boolean
  daysLabel?: string
}

export default function RangeCalendarRoot(props: RangeCalendarRootProps) {
  const {
    value,
    defaultValue,
    onValueChange,
    onApply,
    onClear,
    applyOnRangeComplete = false,
    minDate,
    maxDate,
    locale = dayjs.locale(),
    format = 'D MMM YYYY',
    views = DEFAULT_VIEWS,
    hourCycle = 24,
    hideOutsideDays = true,
    daysLabel = 'days',
    ...rest
  } = useProps('RangeCalendar', props)
  const viewsKey = views.join()
  const { calendarViews, timeViews } = useMemo(() => splitViews(views), [viewsKey])
  const showCalendar = calendarViews.length > 0
  const showTime = timeViews.length > 0
  const commitUnit = calendarViews.at(-1) ?? 'day'
  const time = summaryTimeFormat(timeViews, hourCycle === 12)
  const fullFormat = !showCalendar ? time || format : time ? `${format} ${time}` : format
  const formatDate = (date: Dayjs | null) => (date ? date.locale(locale).format(fullFormat) : '')

  const [current, setRange] = useControllableState<DateRange>({
    value: value === null ? EMPTY_RANGE : value,
    defaultValue: defaultValue ?? EMPTY_RANGE,
    onChange: (next) => onValueChange?.(next, { start: formatDate(next.start), end: formatDate(next.end) }),
  })
  const startStamp = current.start?.valueOf()
  const endStamp = current.end?.valueOf()
  // consumers routinely pass a fresh object every render; identity follows the timestamps instead
  const range = useMemo(() => current, [startStamp, endStamp])
  const [leftMonth, setLeftMonth] = useState(() => (range.start ?? dayjs()).startOf('month'))
  const [store] = useState(createDayStore)

  const withTime = (day: Dayjs, previous: Dayjs | null) =>
    previous ? day.hour(previous.hour()).minute(previous.minute()).second(previous.second()) : day

  const complete = (next: DateRange) => {
    setRange(next)
    if (applyOnRangeComplete && next.start && next.end) onApply?.(next, true)
  }

  const selectDay = useEvent((picked: Dayjs) => {
    const { start, end } = range
    store.set({ hovered: null })
    if (!start || end) return setRange({ start: withTime(picked, start), end: null })
    complete(
      picked.isBefore(start, commitUnit)
        ? { start: withTime(picked, start), end: withTime(start, end) }
        : { start, end: withTime(picked, end) },
    )
  })
  const applyPreset = useEvent((next: DateRange) => {
    if (next.start) setLeftMonth(next.start.startOf('month'))
    complete(next)
  })
  const clear = useEvent(() => {
    setRange(EMPTY_RANGE)
    onClear?.()
  })
  const apply = useEvent(() => onApply?.(range))
  const endpointTime = useEvent((endpoint: RangeEndpoint) => ({
    value: range[endpoint],
    // with a calendar, time only edits an endpoint that is already picked
    disabled: showCalendar && !range[endpoint],
    onChange: (next: Dayjs) => setRange({ ...range, [endpoint]: next }),
  }))

  const root = useMemo<CalendarRootContextValue>(() => {
    const { start, end } = range
    const dayCount = start && end ? end.startOf('day').diff(start.startOf('day'), 'day') + 1 : null
    return {
      locale,
      calendarViews,
      timeViews,
      hourCycle,
      minDate,
      maxDate,
      minKey: minDate ? dayKey(minDate) : -Infinity,
      maxKey: maxDate ? dayKey(maxDate) : Infinity,
      todayKey: dayKey(dayjs()),
      hideOutsideDays,
      store,
      summary:
        start || end
          ? [formatDate(start) || '—', formatDate(end) || '—'].join(showTime ? ' → ' : ' - ') +
            (!showTime && dayCount ? `, ${dayCount} ${daysLabel}` : '')
          : '',
      clear,
      apply,
      time: endpointTime,
    }
  }, [
    locale,
    calendarViews,
    timeViews,
    hourCycle,
    minDate?.valueOf(),
    maxDate?.valueOf(),
    hideOutsideDays,
    range,
    format,
    daysLabel,
  ])
  const panels = useMemo<RangeCalendarContextValue>(
    () => ({ range, leftMonth, setLeftMonth, selectDay, applyPreset }),
    [range, leftMonth],
  )

  return (
    <CalendarRootContext value={root}>
      <RangeCalendarContext value={panels}>
        <Div themeKey="RangeCalendar" {...rest} />
      </RangeCalendarContext>
    </CalendarRootContext>
  )
}
