import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { useInputNumberContext } from './context'

export type InputNumberIncrementState = {
  disabled: boolean
}

export type InputNumberIncrementProps = DivProps<'button', InputNumberIncrementState>

export default function InputNumberIncrement(props: InputNumberIncrementProps) {
  const { onClick, ...rest } = useProps('InputNumber', props, 'increment')
  const { value, max, disabled, readOnly, stepBy } = useInputNumberContext()
  const off = disabled || readOnly || (value !== null && max !== undefined && value >= max)

  return (
    <Div
      as="button"
      themeKey="InputNumber"
      slot="increment"
      state={{ disabled: off }}
      type="button"
      tabIndex={-1}
      disabled={off}
      {...rest}
      onClick={composeEventHandlers(onClick, () => stepBy(1))}
    />
  )
}
