import type { Dayjs } from 'dayjs'

export type PickerCalendarMode = 'date' | 'datetime' | 'time'

export type CalendarView = 'day' | 'month' | 'year'

export type TimeView = 'hours' | 'minutes' | 'seconds'

export type PickerCalendarView = CalendarView | TimeView

export type DateRange = {
  start: Dayjs | null
  end: Dayjs | null
}

export type RangeEndpoint = keyof DateRange
