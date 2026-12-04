import { Div, type DivProps, useProps } from '../../../system'
import { composeEventHandlers } from '../../../utils/compose-event-handlers'
import { YEARS_PER_PAGE, capitalize } from '../utils'
import { useCalendarContext, useCalendarRootContext } from './context'

export type CalendarViewButtonState = {
  view: 'month' | 'year'
  disabled: boolean
}

export type CalendarViewButtonProps = DivProps<'button', CalendarViewButtonState> & {
  view: 'month' | 'year'
}

export default function CalendarViewButton(props: CalendarViewButtonProps) {
  const { view: target, onClick, children, ...rest } = useProps('Calendar', props, 'viewButton')
  const { locale, calendarViews } = useCalendarRootContext()
  const { view, visibleMonth, setView, restoreFocus } = useCalendarContext()

  if (target === 'month' && view !== 'day') return null

  const year = visibleMonth.year()
  const pageStart = year - (year % YEARS_PER_PAGE)
  const label =
    target === 'month'
      ? capitalize(visibleMonth.locale(locale).format('MMMM'))
      : view === 'year'
        ? `${pageStart} – ${pageStart + YEARS_PER_PAGE - 1}`
        : String(year)
  // a view that is not enabled (or already open) leaves the button as a static label
  const disabled = view === target || !calendarViews.includes(target)

  return (
    <Div
      as="button"
      themeKey="Calendar"
      slot="viewButton"
      state={{ view: target, disabled }}
      type="button"
      {...rest}
      disabled={disabled}
      onClick={composeEventHandlers(onClick, () => {
        restoreFocus.current = true
        setView(target)
      })}
    >
      {children ?? label}
    </Div>
  )
}
