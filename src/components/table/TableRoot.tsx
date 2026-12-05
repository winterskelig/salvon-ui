import { useCallback, useMemo, useState } from 'react'
import { useControllableState } from '../../hook/use-controllable-state'
import { Div, type DivProps, useProps } from '../../system'
import { TableContext, type TableContextValue, type TableRowValue, type TableSort } from './context'

export type TableRootProps = DivProps<'table'> & {
  sort?: TableSort | null
  defaultSort?: TableSort | null
  onSortChange?: (sort: TableSort | null) => void
  selected?: TableRowValue[]
  defaultSelected?: TableRowValue[]
  onSelectedChange?: (selected: TableRowValue[]) => void
}

export default function TableRoot(props: TableRootProps) {
  const {
    sort,
    defaultSort = null,
    onSortChange,
    selected,
    defaultSelected = [],
    onSelectedChange,
    ...rest
  } = useProps('Table', props)
  const [sorted, setSorted] = useControllableState({
    value: sort,
    defaultValue: defaultSort,
    onChange: onSortChange,
  })
  const [picked, setPicked] = useControllableState({
    value: selected,
    defaultValue: defaultSelected,
    onChange: onSelectedChange,
  })
  const [rows, setRows] = useState<TableRowValue[]>([])

  const registerRow = useCallback((value: TableRowValue) => {
    setRows((prev) => [...prev, value])
    return () => setRows((prev) => prev.filter((v) => v !== value))
  }, [])

  const context = useMemo<TableContextValue>(() => {
    const set = new Set(picked)
    const pickedRows = rows.filter((v) => set.has(v)).length
    const allSelected = rows.length > 0 && pickedRows === rows.length

    return {
      sort: sorted,
      toggleSort: (key) =>
        setSorted({ key, direction: sorted?.key === key && sorted?.direction === 'asc' ? 'desc' : 'asc' }),
      selected: picked,
      isSelected: (value) => set.has(value),
      toggleSelected: (value) => setPicked(set.has(value) ? picked.filter((v) => v !== value) : [...picked, value]),
      allSelected,
      someSelected: pickedRows > 0 && !allSelected,
      toggleAll: () => {
        const mounted = new Set(rows)
        // values of rows that are not mounted (other pages) stay selected
        setPicked(allSelected ? picked.filter((v) => !mounted.has(v)) : [...picked, ...rows.filter((v) => !set.has(v))])
      },
      clearSelected: () => setPicked([]),
      registerRow,
    }
  }, [sorted, setSorted, picked, setPicked, rows, registerRow])

  return (
    <TableContext value={context}>
      <Div as="table" themeKey="Table" {...rest} />
    </TableContext>
  )
}
