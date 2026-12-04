import { type ChangeEvent, useState } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'

export type InputState = {
  disabled: boolean
  invalid: boolean
  focused: boolean
}

export type InputProps = DivProps<'input', InputState> & {
  invalid?: boolean
  onValueChange?: (value: string, event: ChangeEvent<HTMLInputElement>) => void
}

export default function Input(props: InputProps) {
  const { invalid = false, onValueChange, onChange, onFocus, onBlur, ...rest } = useProps('Input', props)
  const [focused, setFocused] = useState(false)

  return (
    <Div
      as="input"
      themeKey="Input"
      state={{ disabled: !!rest.disabled, invalid, focused }}
      aria-invalid={invalid || undefined}
      {...rest}
      onChange={composeEventHandlers(onChange, (event: ChangeEvent<HTMLInputElement>) =>
        onValueChange?.(event.target.value, event),
      )}
      onFocus={composeEventHandlers(onFocus, () => setFocused(true))}
      onBlur={composeEventHandlers(onBlur, () => setFocused(false))}
    />
  )
}
