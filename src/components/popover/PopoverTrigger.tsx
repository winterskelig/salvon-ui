import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { mergeRefs } from '../../utils/merge-refs'
import { usePopoverContext } from './context'

export type PopoverTriggerState = {
  open: boolean
}

export type PopoverTriggerProps = DivProps<'button', PopoverTriggerState>

export default function PopoverTrigger(props: PopoverTriggerProps) {
  const { ref, onClick, ...rest } = useProps('Popover', props, 'trigger')
  const { open, setOpen, triggerRef, popupId } = usePopoverContext()

  return (
    <Div
      as="button"
      themeKey="Popover"
      slot="trigger"
      state={{ open }}
      type="button"
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={open ? popupId : undefined}
      {...rest}
      ref={mergeRefs(ref, triggerRef)}
      onClick={composeEventHandlers(onClick, () => setOpen(!open))}
    />
  )
}
