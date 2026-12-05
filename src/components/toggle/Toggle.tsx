import { useContext } from 'react'
import { useControllableState } from '../../hook/use-controllable-state'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { ToggleGroupContext } from '../toggle-group/context'

export type ToggleState = {
  pressed: boolean
  disabled: boolean
}

export type ToggleProps = DivProps<'button', ToggleState> & {
  value?: string
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean) => void
}

export default function Toggle(props: ToggleProps) {
  const { pressed, defaultPressed = false, onPressedChange, onClick, ...rest } = useProps('Toggle', props)
  const group = useContext(ToggleGroupContext)
  const { value } = rest
  const grouped = group && value !== undefined
  const [on, setOn] = useControllableState({
    value: grouped ? group.value.includes(value) : pressed,
    defaultValue: defaultPressed,
    onChange: (next) => {
      onPressedChange?.(next)
      if (grouped) group.setPressed(value, next)
    },
  })
  const disabled = group?.disabled || rest.disabled

  return (
    <Div
      as="button"
      themeKey="Toggle"
      state={{ pressed: on, disabled: !!disabled }}
      type="button"
      aria-pressed={on}
      {...(group && { 'data-roving-item': on ? 'active' : '' })}
      {...rest}
      disabled={disabled}
      onClick={composeEventHandlers(onClick, () => setOn(!on))}
    />
  )
}
