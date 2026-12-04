import { Div, type DivProps, useProps } from '../../../system'
import { composeEventHandlers } from '../../../utils/compose-event-handlers'
import type { DateRange } from '../types'
import { useRangeCalendarContext } from './context'

export type RangeCalendarPresetProps = Omit<DivProps<'button'>, 'value'> & {
  value: () => DateRange
}

export default function RangeCalendarPreset(props: RangeCalendarPresetProps) {
  const { value, onClick, ...rest } = useProps('RangeCalendar', props, 'preset')
  const { applyPreset } = useRangeCalendarContext()

  return (
    <Div
      as="button"
      themeKey="RangeCalendar"
      slot="preset"
      type="button"
      {...rest}
      onClick={composeEventHandlers(onClick, () => applyPreset(value()))}
    />
  )
}
