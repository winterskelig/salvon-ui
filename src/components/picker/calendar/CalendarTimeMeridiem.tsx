import type { MouseEvent } from 'react'
import { Div, type DivProps, useProps } from '../../../system'
import { composeEventHandlers } from '../../../utils/compose-event-handlers'
import { useCalendarTimeContext } from './context'

export type CalendarTimeMeridiemState = {
  meridiem: 'am' | 'pm'
  disabled: boolean
}

export type CalendarTimeMeridiemProps = DivProps<'button', CalendarTimeMeridiemState>

export default function CalendarTimeMeridiem(props: CalendarTimeMeridiemProps) {
  const { onClick, onMouseDown, children, ...rest } = useProps('Calendar', props, 'timeMeridiem')
  const { meridiem, disabled, toggleMeridiem } = useCalendarTimeContext()

  if (!meridiem) return null

  return (
    <Div
      as="button"
      themeKey="Calendar"
      slot="timeMeridiem"
      state={{ meridiem, disabled }}
      type="button"
      disabled={disabled}
      {...rest}
      // keeps focus (and the selected section) in the time input
      onMouseDown={composeEventHandlers(onMouseDown, (e: MouseEvent<HTMLButtonElement>) => e.preventDefault())}
      onClick={composeEventHandlers(onClick, toggleMeridiem)}
    >
      {children ?? meridiem.toUpperCase()}
    </Div>
  )
}
