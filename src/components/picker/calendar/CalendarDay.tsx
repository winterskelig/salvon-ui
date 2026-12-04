import type { Dayjs } from 'dayjs'
import { memo, useSyncExternalStore } from 'react'
import { Div, type DivProps, useProps } from '../../../system'
import { composeEventHandlers } from '../../../utils/compose-event-handlers'
import { dayKey } from '../utils'
import { useCalendarContext, useCalendarRootContext } from './context'

const SELECTED = 1
const RANGE_START = 2
const RANGE_END = 4
const IN_RANGE = 8
const TAB_STOP = 16

export type CalendarDayState = {
  selected: boolean
  today: boolean
  outsideMonth: boolean
  disabled: boolean
  inRange: boolean
  rangeStart: boolean
  rangeEnd: boolean
}

export type CalendarDayProps = DivProps<'button', CalendarDayState> & {
  date: Dayjs
}

function CalendarDay(props: CalendarDayProps) {
  const { date, onClick, onFocus, onMouseEnter, children, ...rest } = useProps('Calendar', props, 'day')
  const { locale, store, minKey, maxKey, todayKey } = useCalendarRootContext()
  const { visibleMonth, startKey, endKey, range, commit } = useCalendarContext()
  const key = dayKey(date)
  const month = Math.floor(dayKey(visibleMonth) / 100)
  const inMonth = (k: number | null): k is number => k !== null && Math.floor(k / 100) === month
  const outsideMonth = !inMonth(key)
  const disabled = key < minKey || key > maxKey
  const picking = range && startKey !== null && endKey === null

  // a bitmask, so a hover or focus move re-renders only the days whose flags actually changed
  const snapshot = () => {
    const { hovered, focused } = store.get()
    const fallback = inMonth(startKey) ? startKey : inMonth(todayKey) ? todayKey : month * 100 + 1
    let flags = key === (inMonth(focused) ? focused : fallback) && !outsideMonth ? TAB_STOP : 0
    if (startKey === null) return flags
    if (!range) return key === startKey ? flags | SELECTED : flags

    const other = endKey ?? hovered ?? startKey
    const lo = Math.min(startKey, other)
    const hi = Math.max(startKey, other)
    if (key === lo) flags |= SELECTED | RANGE_START
    if (key === hi) flags |= SELECTED | RANGE_END
    if (key > lo && key < hi) flags |= IN_RANGE
    return flags
  }
  const flags = useSyncExternalStore(store.subscribe, snapshot, snapshot)
  const selected = !!(flags & SELECTED)
  const today = key === todayKey

  return (
    <Div
      as="button"
      themeKey="Calendar"
      slot="day"
      state={{
        selected,
        today,
        outsideMonth,
        disabled,
        inRange: !!(flags & IN_RANGE),
        rangeStart: !!(flags & RANGE_START),
        rangeEnd: !!(flags & RANGE_END),
      }}
      type="button"
      role="gridcell"
      aria-label={date.locale(locale).format('D MMMM YYYY')}
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      aria-current={today ? 'date' : undefined}
      data-date={date.format('YYYY-MM-DD')}
      tabIndex={flags & TAB_STOP ? 0 : -1}
      {...rest}
      onClick={composeEventHandlers(onClick, () => {
        if (!disabled) commit(date, 'day')
      })}
      onFocus={composeEventHandlers(onFocus, () => store.set({ focused: key }))}
      onMouseEnter={composeEventHandlers(onMouseEnter, () => {
        if (picking && !disabled) store.set({ hovered: key })
      })}
    >
      {children ?? date.date()}
    </Div>
  )
}

export default memo(CalendarDay)
