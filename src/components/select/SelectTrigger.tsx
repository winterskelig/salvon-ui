import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { useSelectContext } from './context'

export type SelectTriggerState = {
  open: boolean
  disabled: boolean
}

export type SelectTriggerProps = DivProps<'button', SelectTriggerState>

export default function SelectTrigger(props: SelectTriggerProps) {
  const { onClick, ...rest } = useProps('Select', props, 'trigger')
  const { open, disabled, inputRef, show, hide } = useSelectContext()

  return (
    <Div
      as="button"
      themeKey="Select"
      slot="trigger"
      state={{ open, disabled }}
      type="button"
      tabIndex={-1}
      {...rest}
      disabled={disabled}
      onClick={composeEventHandlers(onClick, () => {
        inputRef.current?.focus()
        if (open) hide()
        else show()
      })}
    />
  )
}
