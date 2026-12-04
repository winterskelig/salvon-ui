import { Div, type DivProps, useProps } from '../../../system'
import { composeEventHandlers } from '../../../utils/compose-event-handlers'
import { mergeRefs } from '../../../utils/merge-refs'
import { usePickerInputContext } from './context'

export type PickerInputTriggerState = {
  open: boolean
  disabled: boolean
}

export type PickerInputTriggerProps = DivProps<'button', PickerInputTriggerState>

export default function PickerInputTrigger(props: PickerInputTriggerProps) {
  const { themeKey, open, setOpen, disabled, triggerRef, popupId } = usePickerInputContext()
  const { ref, onClick, ...rest } = useProps(themeKey, props, 'trigger')

  return (
    <Div
      as="button"
      themeKey={themeKey}
      slot="trigger"
      state={{ open, disabled }}
      type="button"
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={open ? popupId : undefined}
      disabled={disabled}
      {...rest}
      ref={mergeRefs(ref, triggerRef)}
      onClick={composeEventHandlers(onClick, () => setOpen(!open))}
    />
  )
}
