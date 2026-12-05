import { useControllableState } from '../../hook/use-controllable-state'
import { useRovingFocus } from '../../hook/use-roving-focus'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { mergeRefs } from '../../utils/merge-refs'
import { AccordionContext } from './context'

export type AccordionRootState = {
  multiple: boolean
  disabled: boolean
}

export type AccordionRootProps = DivProps<'div', AccordionRootState> & {
  multiple?: boolean
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  disabled?: boolean
}

export default function AccordionRoot(props: AccordionRootProps) {
  const {
    multiple = false,
    value,
    defaultValue = [],
    onValueChange,
    disabled = false,
    ref,
    onKeyDown,
    ...rest
  } = useProps('Accordion', props)
  const [current, setValue] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  })
  // APG keeps every trigger in the tab order, arrows are an extra
  const roving = useRovingFocus({ orientation: 'vertical', tabStop: false })

  const toggle = (item: string) => {
    if (current.includes(item)) setValue(current.filter((v) => v !== item))
    else setValue(multiple ? [...current, item] : [item])
  }

  return (
    <AccordionContext value={{ value: current, toggle, disabled }}>
      <Div
        themeKey="Accordion"
        state={{ multiple, disabled }}
        {...rest}
        ref={mergeRefs<HTMLElement>(ref, roving.ref)}
        onKeyDown={composeEventHandlers(onKeyDown, roving.onKeyDown)}
      />
    </AccordionContext>
  )
}
