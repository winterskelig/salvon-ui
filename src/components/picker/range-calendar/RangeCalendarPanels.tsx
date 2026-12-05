import { Div, type DivProps, useProps } from '../../../system'
import { composeEventHandlers } from '../../../utils/compose-event-handlers'
import { useCalendarRootContext } from '../calendar/context'

export type RangeCalendarPanelsProps = DivProps<'div'>

export default function RangeCalendarPanels(props: RangeCalendarPanelsProps) {
  const { onMouseLeave, ...rest } = useProps('RangeCalendar', props, 'panels')
  const { calendarViews, store } = useCalendarRootContext()

  if (!calendarViews.length) return null

  return (
    <Div
      themeKey="RangeCalendar"
      slot="panels"
      base={{ display: 'flex' }}
      {...rest}
      onMouseLeave={composeEventHandlers(onMouseLeave, () => store.set({ hovered: null }))}
    />
  )
}
