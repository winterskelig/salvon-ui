import { useEffect } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { type TableRowValue, useTable } from './context'

export type TableRowState = {
  selected: boolean
  disabled: boolean
}

export type TableRowProps = DivProps<'tr', TableRowState> & {
  value?: TableRowValue
  disabled?: boolean
}

export default function TableRow(props: TableRowProps) {
  const { value, disabled = false, ...rest } = useProps('Table', props, 'row')
  const { isSelected, registerRow } = useTable()
  const selected = value !== undefined && isSelected(value)

  useEffect(() => {
    if (value !== undefined && !disabled) return registerRow(value)
  }, [value, disabled, registerRow])

  return (
    <Div
      as="tr"
      themeKey="Table"
      slot="row"
      state={{ selected, disabled }}
      aria-selected={value === undefined ? undefined : selected}
      {...rest}
    />
  )
}
