import { useContext } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { TableHeaderCellContext, type TableSortDirection, useTable } from './context'

export type TableSortTriggerState = {
  sort: TableSortDirection | undefined
  disabled: boolean
}

export type TableSortTriggerProps = DivProps<'button', TableSortTriggerState>

export default function TableSortTrigger(props: TableSortTriggerProps) {
  const { onClick, ...rest } = useProps('Table', props, 'sortTrigger')
  const sortKey = useContext(TableHeaderCellContext)
  const { sort, toggleSort } = useTable()
  const disabled = !!rest.disabled || sortKey === undefined

  return (
    <Div
      as="button"
      themeKey="Table"
      slot="sortTrigger"
      state={{ sort: sort?.key === sortKey ? sort?.direction : undefined, disabled }}
      type="button"
      {...rest}
      disabled={disabled}
      onClick={composeEventHandlers(onClick, () => sortKey !== undefined && toggleSort(sortKey))}
    />
  )
}
