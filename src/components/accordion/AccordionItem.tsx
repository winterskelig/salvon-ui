import { useId } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { AccordionItemContext, useAccordionContext } from './context'

export type AccordionItemState = {
  open: boolean
  disabled: boolean
}

export type AccordionItemProps = DivProps<'div', AccordionItemState> & {
  value: string
  disabled?: boolean
}

export default function AccordionItem(props: AccordionItemProps) {
  const { value, disabled = false, ...rest } = useProps('Accordion', props, 'item')
  const root = useAccordionContext()
  const id = useId()
  const state = { open: root.value.includes(value), disabled: root.disabled || disabled }

  return (
    <AccordionItemContext
      value={{ ...state, toggle: () => root.toggle(value), triggerId: `${id}-trigger`, panelId: `${id}-panel` }}
    >
      <Div themeKey="Accordion" slot="item" state={state} {...rest} />
    </AccordionItemContext>
  )
}
