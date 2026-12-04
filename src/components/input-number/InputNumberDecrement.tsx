import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { useInputNumberContext } from './context'

export type InputNumberDecrementState = {
  disabled: boolean
}

export type InputNumberDecrementProps = DivProps<'button', InputNumberDecrementState>

export default function InputNumberDecrement(props: InputNumberDecrementProps) {
  const { onClick, ...rest } = useProps('InputNumber', props, 'decrement')
  const { value, min, disabled, readOnly, stepBy } = useInputNumberContext()
  const off = disabled || readOnly || (value !== null && min !== undefined && value <= min)

  return (
    <Div
      as="button"
      themeKey="InputNumber"
      slot="decrement"
      state={{ disabled: off }}
      type="button"
      tabIndex={-1}
      disabled={off}
      {...rest}
      onClick={composeEventHandlers(onClick, () => stepBy(-1))}
    />
  )
}
