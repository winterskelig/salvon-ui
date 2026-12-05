import type { ChangeEvent, KeyboardEvent } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { useInputNumberContext } from './context'

export type InputNumberInputState = {
  disabled: boolean
  readOnly: boolean
}

export type InputNumberInputProps = Omit<DivProps<'input', InputNumberInputState>, 'value' | 'defaultValue'>

export default function InputNumberInput(props: InputNumberInputProps) {
  const { onChange, onBlur, onKeyDown, ...rest } = useProps('InputNumber', props, 'input')
  const { value, text, min, max, disabled, readOnly, sanitize, type, commit, stepBy } = useInputNumberContext()

  return (
    <Div
      as="input"
      themeKey="InputNumber"
      slot="input"
      state={{ disabled, readOnly }}
      type="text"
      role="spinbutton"
      inputMode="decimal"
      autoComplete="off"
      aria-valuenow={value ?? undefined}
      aria-valuemin={min}
      aria-valuemax={max}
      disabled={disabled}
      readOnly={readOnly}
      {...rest}
      value={text}
      onChange={composeEventHandlers(onChange, (e: ChangeEvent<HTMLInputElement>) => {
        const input = e.currentTarget
        const next = sanitize(input.value)
        if (next !== input.value) {
          // write the DOM ourselves so React sees no difference and does not throw the caret to the end
          const caret = sanitize(input.value.slice(0, input.selectionStart ?? input.value.length)).length
          input.value = next
          input.setSelectionRange(caret, caret)
        }
        type(next)
      })}
      onBlur={composeEventHandlers(onBlur, commit)}
      onKeyDown={composeEventHandlers(onKeyDown, (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') commit()
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault()
          stepBy(e.key === 'ArrowUp' ? 1 : -1)
        }
      })}
    />
  )
}
