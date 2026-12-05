import { createStrictContext } from '../../utils/create-strict-context'

export type AccordionContextValue = {
  value: string[]
  toggle: (value: string) => void
  disabled: boolean
}

export type AccordionItemContextValue = {
  open: boolean
  disabled: boolean
  toggle: () => void
  triggerId: string
  panelId: string
}

export const [AccordionContext, useAccordionContext] = createStrictContext<AccordionContextValue>('Accordion')

export const [AccordionItemContext, useAccordionItemContext] =
  createStrictContext<AccordionItemContextValue>('Accordion')
