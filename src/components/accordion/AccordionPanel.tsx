import { Div, type DivProps, useProps } from '../../system'
import { useAccordionItemContext } from './context'

export type AccordionPanelState = {
  open: boolean
  disabled: boolean
}

export type AccordionPanelProps = DivProps<'div', AccordionPanelState>

export default function AccordionPanel(props: AccordionPanelProps) {
  const rest = useProps('Accordion', props, 'panel')
  const { open, disabled, triggerId, panelId } = useAccordionItemContext()

  if (!open) return null

  return (
    <Div
      themeKey="Accordion"
      slot="panel"
      state={{ open, disabled }}
      role="region"
      id={panelId}
      aria-labelledby={triggerId}
      {...rest}
    />
  )
}
