import { type MouseEvent, useEffect, useRef, useSyncExternalStore } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { mergeRefs } from '../../utils/merge-refs'
import { scrollIntoList } from '../../utils/scroll-into-list'
import { useSelectContext } from './context'
import type { SelectOption as Option } from './SelectRoot'

export type SelectOptionState = {
  selected: boolean
  highlighted: boolean
  disabled: boolean
}

export type SelectOptionProps = DivProps<'li', SelectOptionState> & {
  option: Option
}

export default function SelectOption(props: SelectOptionProps) {
  const { option, ref, children, onClick, onPointerMove, ...rest } = useProps('Select', props, 'option')
  const { highlight, indexOf, listId, isSelected, isDisabled, select } = useSelectContext()
  const highlighted = useSyncExternalStore(
    highlight.subscribe,
    () => highlight.get() === option.value,
    () => false,
  )
  const selected = isSelected(option)
  const disabled = isDisabled(option)
  const node = useRef<HTMLLIElement>(null)

  useEffect(() => {
    if (highlighted && node.current) scrollIntoList(node.current)
  }, [highlighted])

  return (
    <Div
      as="li"
      themeKey="Select"
      slot="option"
      state={{ selected, highlighted, disabled }}
      role="option"
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      {...rest}
      id={`${listId}-${indexOf.get(option.value)}`}
      ref={mergeRefs(ref, node)}
      onClick={composeEventHandlers(onClick, (event: MouseEvent<HTMLLIElement>) => select(option, event))}
      onPointerMove={composeEventHandlers(onPointerMove, () => {
        if (!disabled) highlight.set(option.value)
      })}
    >
      {children ?? option.label}
    </Div>
  )
}
