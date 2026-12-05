import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { mergeRefs } from '../../utils/merge-refs'
import { useOmniSearchContext } from './context'

export type OmniSearchTriggerState = {
  open: boolean
}

export type OmniSearchTriggerProps = DivProps<'button', OmniSearchTriggerState>

export default function OmniSearchTrigger(props: OmniSearchTriggerProps) {
  const { ref, onClick, ...rest } = useProps('OmniSearch', props, 'trigger')
  const { open, setOpen, triggerRef } = useOmniSearchContext()

  return (
    <Div
      as="button"
      themeKey="OmniSearch"
      slot="trigger"
      state={{ open }}
      type="button"
      aria-haspopup="dialog"
      aria-expanded={open}
      {...rest}
      ref={mergeRefs(ref, triggerRef)}
      onClick={composeEventHandlers(onClick, () => setOpen(!open))}
    />
  )
}
