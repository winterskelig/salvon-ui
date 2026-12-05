import { useProps } from '../../../system'
import CalendarRoot, { type CalendarRootProps } from '../calendar/CalendarRoot'
import { usePickerInputContext, usePickerInputValueContext } from './context'

export type PickerInputCalendarProps = Omit<
  CalendarRootProps,
  'value' | 'defaultValue' | 'onValueChange' | 'onApply' | 'onClear' | 'locale'
>

export default function PickerInputCalendar(props: PickerInputCalendarProps) {
  const rest = useProps('PickerInput', props, 'calendar')
  const { locale } = usePickerInputContext()
  const value = usePickerInputValueContext()

  return <CalendarRoot {...rest} {...value} locale={locale} />
}
