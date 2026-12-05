import type { MouseEvent } from 'react'
import { Div, type DivProps, useProps } from '../../../system'
import { composeEventHandlers } from '../../../utils/compose-event-handlers'
import { useCalendarTimeStepContext } from './context'

export type CalendarTimeDecrementState = {
  disabled: boolean
}

export type CalendarTimeDecrementProps = DivProps<'button', CalendarTimeDecrementState>

export default function CalendarTimeDecrement(props: CalendarTimeDecrementProps) {
  const { onClick, onMouseDown, ...rest } = useProps('Calendar', props, 'timeDecrement')
  const { step, disabled } = useCalendarTimeStepContext()

  return (
    <Div
      as="button"
      themeKey="Calendar"
      slot="timeDecrement"
      state={{ disabled }}
      type="button"
      disabled={disabled}
      {...rest}
      // keeps focus (and the selected section) in the time input
      onMouseDown={composeEventHandlers(onMouseDown, (e: MouseEvent<HTMLButtonElement>) => e.preventDefault())}
      onClick={composeEventHandlers(onClick, () => step(-1))}
    />
  )
}
