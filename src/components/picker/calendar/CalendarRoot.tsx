import dayjs, { type Dayjs } from 'dayjs'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useControllableState } from '../../../hook/use-controllable-state'
import { Div, type DivProps, useProps } from '../../../system'
import type { CalendarView, PickerCalendarMode, PickerCalendarView } from '../types'
import { createDayStore, dayKey, splitViews, summaryTimeFormat, useEvent } from '../utils'
import {
  CalendarContext,
  type CalendarContextValue,
  CalendarRootContext,
  type CalendarRootContextValue,
} from './context'

const MODE_VIEWS: Record<PickerCalendarMode, PickerCalendarView[]> = {
  date: ['year', 'month', 'day'],
  time: ['hours', 'minutes', 'seconds'],
  datetime: ['year', 'month', 'day', 'hours', 'minutes', 'seconds'],
}

export type CalendarRootState = {
  view: CalendarView
}

export type CalendarRootProps = Omit<DivProps<'div', CalendarRootState>, 'defaultValue'> & {
  mode?: PickerCalendarMode
  value?: Dayjs | null
  defaultValue?: Dayjs | null
  onValueChange?: (value: Dayjs | null, formattedValue: string) => void
  onApply?: (value: Dayjs | null) => void
  onClear?: () => void
  minDate?: Dayjs
  maxDate?: Dayjs
  locale?: string
  format?: string
  hourCycle?: 12 | 24
  views?: PickerCalendarView[]
  openTo?: CalendarView
  hideOutsideDays?: boolean
}

export default function CalendarRoot(props: CalendarRootProps) {
  const {
    mode = 'date',
    value,
    defaultValue = null,
    onValueChange,
    onApply,
    onClear,
    minDate,
    maxDate,
    locale = dayjs.locale(),
    format,
    hourCycle = 24,
    views,
    openTo,
    hideOutsideDays = false,
    ...rest
  } = useProps('Calendar', props)
  const viewList = views ?? MODE_VIEWS[mode]
  const viewsKey = viewList.join()
  const { calendarViews, timeViews } = useMemo(() => splitViews(viewList), [viewsKey])
  const minView = calendarViews.at(-1)

  const formatValue = (v: Dayjs | null) => {
    if (!v) return ''
    if (format) return v.locale(locale).format(format)
    const date = !minView ? '' : minView === 'year' ? 'YYYY' : minView === 'month' ? 'MM/YYYY' : 'DD/MM/YYYY'
    const auto = [date, summaryTimeFormat(timeViews, hourCycle === 12)].filter(Boolean).join(' ')
    return auto ? v.format(auto) : ''
  }

  const [current, setValue] = useControllableState<Dayjs | null>({
    value,
    defaultValue,
    onChange: (next) => onValueChange?.(next, formatValue(next)),
  })
  const [view, setView] = useState<CalendarView>(openTo ?? minView ?? 'day')
  const [visibleMonth, setVisibleMonth] = useState(() => (current ?? dayjs()).startOf('month'))
  const [store] = useState(createDayStore)
  const restoreFocus = useRef(false)
  const stamp = current?.valueOf()
  const base = () => current ?? dayjs().startOf('day')

  const lastValueMonth = useRef(current?.format('YYYY-MM'))
  useEffect(() => {
    const key = current?.format('YYYY-MM')
    if (current && key !== lastValueMonth.current) setVisibleMonth(current.startOf('month'))
    lastValueMonth.current = key
  }, [stamp])

  const commit = useEvent((date: Dayjs, unit: CalendarView) => {
    const from = base()
    if (unit === 'day') {
      setVisibleMonth(date.startOf('month'))
      setValue(date.hour(from.hour()).minute(from.minute()).second(from.second()))
    } else if (unit === 'month') setValue(date.date(Math.min(from.date(), date.daysInMonth())))
    else setValue(from.year(date.year()))
  })
  const clear = useEvent(() => {
    setValue(null)
    onClear?.()
  })
  const apply = useEvent(() => onApply?.(current))
  const time = useEvent(() => ({ value: current, disabled: false, onChange: setValue }))
  const quickAction = useEvent((next: (current: Dayjs | null) => Dayjs) => {
    const picked = next(current)
    setVisibleMonth(picked.startOf('month'))
    setValue(picked)
  })

  const root = useMemo<CalendarRootContextValue>(
    () => ({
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
      summary: formatValue(current),
      clear,
      apply,
      time,
      quickAction,
    }),
    // dayjs props are compared by timestamp: consumers routinely pass a fresh object every render
    [
      locale,
      calendarViews,
      timeViews,
      hourCycle,
      minDate?.valueOf(),
      maxDate?.valueOf(),
      hideOutsideDays,
      stamp,
      format,
    ],
  )
  const panel = useMemo<CalendarContextValue>(
    () => ({
      view,
      setView,
      visibleMonth,
      setVisibleMonth,
      start: current,
      startKey: current ? dayKey(current) : null,
      endKey: null,
      range: false,
      commit,
      restoreFocus,
    }),
    [view, visibleMonth, stamp],
  )

  return (
    <CalendarRootContext value={root}>
      <CalendarContext value={panel}>
        <Div themeKey="Calendar" state={{ view }} {...rest} />
      </CalendarContext>
    </CalendarRootContext>
  )
}
