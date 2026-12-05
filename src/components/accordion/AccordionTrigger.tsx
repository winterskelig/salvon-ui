import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { useAccordionItemContext } from './context'

export type AccordionTriggerState = {
  open: boolean
  disabled: boolean
}

export type AccordionTriggerProps = DivProps<'button', AccordionTriggerState>

export default function AccordionTrigger(props: AccordionTriggerProps) {
  const { onClick, ...rest } = useProps('Accordion', props, 'trigger')
  const item = useAccordionItemContext()
  const disabled = item.disabled || !!rest.disabled

  return (
    <Div
      as="button"
      themeKey="Accordion"
      slot="trigger"
      state={{ open: item.open, disabled }}
      type="button"
      id={item.triggerId}
      aria-expanded={item.open}
      aria-controls={item.panelId}
      data-roving-item=""
      {...rest}
      disabled={disabled}
      onClick={composeEventHandlers(onClick, item.toggle)}
    />
  )
}
