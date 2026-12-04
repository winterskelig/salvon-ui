import type { MouseEvent } from 'react'
import { Div, type DivProps, useProps } from '../../../system'
import { composeEventHandlers } from '../../../utils/compose-event-handlers'
import { useCalendarTimeStepContext } from './context'

export type CalendarTimeIncrementState = {
  disabled: boolean
}

export type CalendarTimeIncrementProps = DivProps<'button', CalendarTimeIncrementState>

export default function CalendarTimeIncrement(props: CalendarTimeIncrementProps) {
  const { onClick, onMouseDown, ...rest } = useProps('Calendar', props, 'timeIncrement')
  const { step, disabled } = useCalendarTimeStepContext()

  return (
    <Div
      as="button"
      themeKey="Calendar"
      slot="timeIncrement"
      state={{ disabled }}
      type="button"
      disabled={disabled}
      {...rest}
      // keeps focus (and the selected section) in the time input
      onMouseDown={composeEventHandlers(onMouseDown, (e: MouseEvent<HTMLButtonElement>) => e.preventDefault())}
      onClick={composeEventHandlers(onClick, () => step(1))}
    />
  )
}
