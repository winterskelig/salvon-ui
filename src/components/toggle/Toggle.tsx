import { useControllableState } from '../../hook/use-controllable-state'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'

export type ToggleState = {
  pressed: boolean
  disabled: boolean
}

export type ToggleProps = DivProps<'button', ToggleState> & {
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean) => void
}

export default function Toggle(props: ToggleProps) {
  const { pressed, defaultPressed = false, onPressedChange, onClick, ...rest } = useProps('Toggle', props)
  const [on, setOn] = useControllableState({
    value: pressed,
    defaultValue: defaultPressed,
    onChange: onPressedChange,
  })

  return (
    <Div
      as="button"
      name="Toggle"
      state={{ pressed: on, disabled: !!rest.disabled }}
      type="button"
      aria-pressed={on}
      {...rest}
      onClick={composeEventHandlers(onClick, () => setOn(!on))}
    />
  )
}
