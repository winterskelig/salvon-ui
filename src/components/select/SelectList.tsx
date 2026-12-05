import { Fragment, type ReactNode } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { useSelectContext } from './context'
import SelectOption from './SelectOption'
import type { SelectOption as Option } from './SelectRoot'

export type SelectListItemState = {
  index: number
  selected: boolean
  disabled: boolean
}

export type SelectListProps<T extends string | number = string | number> = Omit<DivProps<'ul'>, 'children'> & {
  children?: (option: Option<T>, state: SelectListItemState) => ReactNode
}

export default function SelectList<T extends string | number = string | number>(props: SelectListProps<T>) {
  const { children = (option: Option<T>) => <SelectOption option={option} />, ...rest } = useProps(
    'Select',
    props,
    'list',
  )
  const { multiple, filtered, listId, isSelected, isDisabled } = useSelectContext()

  if (!filtered.length) return null

  return (
    <Div
      as="ul"
      themeKey="Select"
      slot="list"
      role="listbox"
      aria-multiselectable={multiple || undefined}
      {...rest}
      id={listId}
    >
      {filtered.map((option: Option<T>, index) => (
        <Fragment key={option.value}>
          {children(option, { index, selected: isSelected(option), disabled: isDisabled(option) })}
        </Fragment>
      ))}
    </Div>
  )
}
