import type { Dayjs } from 'dayjs'
import { createStrictContext } from '../../../utils/create-strict-context'
import type { DateRange } from '../types'

export type RangeCalendarContextValue = {
  range: DateRange
  leftMonth: Dayjs
  setLeftMonth: (month: Dayjs) => void
  selectDay: (day: Dayjs) => void
  applyPreset: (range: DateRange) => void
}

export const [RangeCalendarContext, useRangeCalendarContext] =
  createStrictContext<RangeCalendarContextValue>('RangeCalendar')
