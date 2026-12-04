import { Div, type DivProps, useProps } from '../../../system'
import { composeEventHandlers } from '../../../utils/compose-event-handlers'
import type { CalendarView } from '../types'
import { YEARS_PER_PAGE } from '../utils'
import { useCalendarContext } from './context'

export type CalendarNavButtonState = {
  view: CalendarView
}

export type CalendarNavButtonProps = DivProps<'button', CalendarNavButtonState> & {
  step?: 'month' | 'year'
}

type Props = CalendarNavButtonProps & {
  slot: 'prevButton' | 'nextButton'
  direction: 1 | -1
}

export default function CalendarNavButton({ slot, direction, ...props }: Props) {
  const { step = 'month', onClick, ...rest } = useProps('Calendar', props, slot)
  const { view, visibleMonth, setVisibleMonth } = useCalendarContext()

  // month and year views have a single pair of arrows, the plain one already steps years there
  if (step === 'year' && view !== 'day') return null

  const go = () => {
    if (view === 'year') setVisibleMonth(visibleMonth.add(direction * YEARS_PER_PAGE, 'year'))
    else setVisibleMonth(visibleMonth.add(direction, view === 'month' ? 'year' : step))
  }

  return (
    <Div
      as="button"
      themeKey="Calendar"
      slot={slot}
      state={{ view }}
      type="button"
      {...rest}
      onClick={composeEventHandlers(onClick, go)}
    />
  )
}
