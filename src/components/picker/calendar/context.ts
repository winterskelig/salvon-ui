import type { Dayjs } from 'dayjs'
import type { RefObject } from 'react'
import { createStrictContext } from '../../../utils/create-strict-context'
import type { CalendarView, RangeEndpoint, TimeView } from '../types'
import type { DayStore } from '../utils'

export type CalendarRootContextValue = {
  locale: string
  calendarViews: CalendarView[]
  timeViews: TimeView[]
  hourCycle: 12 | 24
  minDate?: Dayjs
  maxDate?: Dayjs
  minKey: number
  maxKey: number
  todayKey: number
  hideOutsideDays: boolean
  store: DayStore
  summary: string
  clear: () => void
  apply: () => void
  time: (endpoint: RangeEndpoint) => {
    value: Dayjs | null
    disabled: boolean
    onChange: (value: Dayjs) => void
  }
  quickAction?: (value: (current: Dayjs | null) => Dayjs) => void
}

// per month panel: Calendar.Root provides one, RangeCalendar.Panel provides one each
export type CalendarContextValue = {
  view: CalendarView
  setView: (view: CalendarView) => void
  visibleMonth: Dayjs
  setVisibleMonth: (month: Dayjs) => void
  start: Dayjs | null
  startKey: number | null
  endKey: number | null
  range: boolean
  commit: (date: Dayjs, unit: CalendarView) => void
  restoreFocus: RefObject<boolean>
}

export type CalendarTimeContextValue = {
  inputRef: RefObject<HTMLInputElement | null>
  text: string
  disabled: boolean
  meridiem: 'am' | 'pm' | null
  setDraft: (draft: string) => void
  commitDraft: (raw: string) => void
  selectSectionAt: (caret: number) => void
  moveSection: (direction: 1 | -1) => void
  setFocused: (focused: boolean) => void
  toggleMeridiem: () => void
}

export type CalendarTimeColumnContextValue = {
  inputRef: RefObject<HTMLInputElement | null>
  text: string
  label: string
  disabled: boolean
  readOnly: boolean
  focus: () => void
  blur: () => void
  type: (raw: string) => void
}

export type CalendarTimeStepContextValue = {
  step: (direction: 1 | -1) => void
  disabled: boolean
}

export const [CalendarRootContext, useCalendarRootContext] =
  createStrictContext<CalendarRootContextValue>('Calendar')

export const [CalendarContext, useCalendarContext] = createStrictContext<CalendarContextValue>('Calendar')

export const [CalendarTimeContext, useCalendarTimeContext] =
  createStrictContext<CalendarTimeContextValue>('Calendar.Time')

export const [CalendarTimeColumnContext, useCalendarTimeColumnContext] =
  createStrictContext<CalendarTimeColumnContextValue>('Calendar.TimeColumn')

export const [CalendarTimeStepContext, useCalendarTimeStepContext] =
  createStrictContext<CalendarTimeStepContextValue>('Calendar.Time')
