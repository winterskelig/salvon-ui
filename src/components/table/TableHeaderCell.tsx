import { Div, type DivProps, useProps } from '../../system'
import { TableHeaderCellContext, type TableSortDirection, useTable } from './context'

export type TableHeaderCellState = {
  sortable: boolean
  sort: TableSortDirection | undefined
}

export type TableHeaderCellProps = DivProps<'th', TableHeaderCellState> & {
  sortKey?: string
}

export default function TableHeaderCell(props: TableHeaderCellProps) {
  const { sortKey, ...rest } = useProps('Table', props, 'headerCell')
  const { sort } = useTable()
  const direction = sort?.key === sortKey ? sort?.direction : undefined

  return (
    <TableHeaderCellContext value={sortKey}>
      <Div
        as="th"
        themeKey="Table"
        slot="headerCell"
        state={{ sortable: sortKey !== undefined, sort: direction }}
        scope="col"
        aria-sort={direction && (direction === 'asc' ? 'ascending' : 'descending')}
        {...rest}
      />
    </TableHeaderCellContext>
  )
}
