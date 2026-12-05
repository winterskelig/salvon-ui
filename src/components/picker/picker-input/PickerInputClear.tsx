import { Div, type DivProps, useProps } from '../../../system'
import { composeEventHandlers } from '../../../utils/compose-event-handlers'
import { usePickerInputContext } from './context'

export type PickerInputClearProps = DivProps<'button'>

export default function PickerInputClear(props: PickerInputClearProps) {
  const { themeKey, hasValue, disabled, clear } = usePickerInputContext()
  const { onClick, ...rest } = useProps(themeKey, props, 'clear')

  if (!hasValue || disabled) return null

  return (
    <Div
      as="button"
      themeKey={themeKey}
      slot="clear"
      type="button"
      aria-label="clear"
      {...rest}
      onClick={composeEventHandlers(onClick, clear)}
    />
  )
}
