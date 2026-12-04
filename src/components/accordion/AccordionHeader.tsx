import { Div, type DivProps, useProps } from '../../system'
import { useAccordionItemContext } from './context'

export type AccordionHeaderState = {
  open: boolean
  disabled: boolean
}

export type AccordionHeaderProps = DivProps<'h3', AccordionHeaderState>

export default function AccordionHeader(props: AccordionHeaderProps) {
  const rest = useProps('Accordion', props, 'header')
  const { open, disabled } = useAccordionItemContext()

  return <Div as="h3" themeKey="Accordion" slot="header" state={{ open, disabled }} {...rest} />
}
