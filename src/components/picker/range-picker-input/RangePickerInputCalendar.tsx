import { useProps } from '../../../system'
import { usePickerInputContext } from '../picker-input/context'
import RangeCalendarRoot, { type RangeCalendarRootProps } from '../range-calendar/RangeCalendarRoot'
import { useRangePickerInputValueContext } from './context'

export type RangePickerInputCalendarProps = Omit<
  RangeCalendarRootProps,
  'value' | 'defaultValue' | 'onValueChange' | 'onApply' | 'onClear' | 'locale'
>

export default function RangePickerInputCalendar(props: RangePickerInputCalendarProps) {
  const rest = useProps('RangePickerInput', props, 'calendar')
  const { locale } = usePickerInputContext()
  const value = useRangePickerInputValueContext()

  return <RangeCalendarRoot {...rest} {...value} locale={locale} />
}
