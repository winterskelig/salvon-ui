import CalendarNavButton, { type CalendarNavButtonProps, type CalendarNavButtonState } from './CalendarNavButton'

export type CalendarNextButtonState = CalendarNavButtonState

export type CalendarNextButtonProps = CalendarNavButtonProps

export default function CalendarNextButton(props: CalendarNextButtonProps) {
  return <CalendarNavButton slot="nextButton" direction={1} {...props} />
}
