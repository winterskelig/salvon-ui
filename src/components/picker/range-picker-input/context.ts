import { createStrictContext } from '../../../utils/create-strict-context'
import type { DateRange } from '../types'

export type RangePickerInputValueContextValue = {
  value: DateRange
  onValueChange: (value: DateRange) => void
  onApply: (value: DateRange, auto?: boolean) => void
  onClear: () => void
}

export const [RangePickerInputValueContext, useRangePickerInputValueContext] =
  createStrictContext<RangePickerInputValueContextValue>('RangePickerInput')
