import { Div, type DivProps, useProps } from '../../../system'

export type CalendarWeekdayProps = DivProps<'div'>

export default function CalendarWeekday(props: CalendarWeekdayProps) {
  const rest = useProps('Calendar', props, 'weekday')

  return <Div themeKey="Calendar" slot="weekday" role="columnheader" {...rest} />
}
