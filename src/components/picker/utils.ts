import type { Dayjs } from 'dayjs'
import { useCallback, useRef } from 'react'
import type { CalendarView, DateRange, PickerCalendarView, TimeView } from './types'

export const YEARS_PER_PAGE = 16

export const EMPTY_RANGE: DateRange = { start: null, end: null }

const CALENDAR_ORDER: CalendarView[] = ['year', 'month', 'day']
const TIME_ORDER: TimeView[] = ['hours', 'minutes', 'seconds']

export function splitViews(views: PickerCalendarView[]) {
  return {
    calendarViews: CALENDAR_ORDER.filter((view) => views.includes(view)),
    timeViews: TIME_ORDER.filter((view) => views.includes(view)),
  }
}

export function timeFormat(timeViews: TimeView[], is12h: boolean) {
  const parts: string[] = []
  if (timeViews.includes('hours')) parts.push(is12h ? 'hh' : 'HH')
  if (timeViews.includes('minutes')) parts.push('mm')
  if (timeViews.includes('seconds')) parts.push('ss')
  return parts.join(':')
}

export function summaryTimeFormat(timeViews: TimeView[], is12h: boolean) {
  const format = timeFormat(timeViews, is12h)
  return format && is12h && timeViews.includes('hours') ? `${format} A` : format
}

// order-preserving integer, so day comparisons in the hot hover path are plain number math
export function dayKey(date: Dayjs) {
  return date.year() * 10000 + (date.month() + 1) * 100 + date.date()
}

export function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function monthWeeks(month: Dayjs) {
  const first = month.startOf('month')
  const offset = (first.day() + 6) % 7
  const start = first.subtract(offset, 'day')
  const weeks = Math.ceil((offset + month.daysInMonth()) / 7)
  return Array.from({ length: weeks }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => start.add(week * 7 + day, 'day')),
  )
}

type DayStoreState = {
  hovered: number | null
  focused: number | null
}

export type DayStore = ReturnType<typeof createDayStore>

// hover and roving focus live outside React state: each day subscribes and re-renders only when its own flags change
export function createDayStore() {
  let state: DayStoreState = { hovered: null, focused: null }
  const listeners = new Set<() => void>()

  return {
    get: () => state,
    set(patch: Partial<DayStoreState>) {
      const next = { ...state, ...patch }
      if (next.hovered === state.hovered && next.focused === state.focused) return
      state = next
      listeners.forEach((listener) => listener())
    },
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

// stable identity, always calls the latest closure - keeps memoised context values from changing every render
export function useEvent<A extends unknown[], R>(fn: (...args: A) => R) {
  const latest = useRef(fn)
  latest.current = fn
  return useCallback((...args: A) => latest.current(...args), [])
}
