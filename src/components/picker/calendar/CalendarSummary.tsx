import { Div, type DivProps, useProps } from '../../../system'
import { useCalendarRootContext } from './context'

export type CalendarSummaryState = {
  empty: boolean
}

export type CalendarSummaryProps = DivProps<'div', CalendarSummaryState>

export default function CalendarSummary(props: CalendarSummaryProps) {
  const { children, ...rest } = useProps('Calendar', props, 'summary')
  const { summary } = useCalendarRootContext()

  return (
    <Div themeKey="Calendar" slot="summary" state={{ empty: !summary }} {...rest}>
      {children ?? summary}
    </Div>
  )
}
