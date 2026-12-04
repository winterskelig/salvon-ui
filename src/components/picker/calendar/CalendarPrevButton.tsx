import CalendarNavButton, { type CalendarNavButtonProps, type CalendarNavButtonState } from './CalendarNavButton'

export type CalendarPrevButtonState = CalendarNavButtonState

export type CalendarPrevButtonProps = CalendarNavButtonProps

export default function CalendarPrevButton(props: CalendarPrevButtonProps) {
  return <CalendarNavButton slot="prevButton" direction={-1} {...props} />
}
