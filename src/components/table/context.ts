import { createContext } from 'react'
import { createStrictContext } from '../../utils/create-strict-context'

export type TableSortDirection = 'asc' | 'desc'

export type TableSort = {
  key: string
  direction: TableSortDirection
}

export type TableRowValue = string | number

export type TableContextValue = {
  sort: TableSort | null
  toggleSort: (key: string) => void
  selected: TableRowValue[]
  isSelected: (value: TableRowValue) => boolean
  toggleSelected: (value: TableRowValue) => void
  allSelected: boolean
  someSelected: boolean
  toggleAll: () => void
  clearSelected: () => void
  registerRow: (value: TableRowValue) => () => void
}

export const [TableContext, useTable] = createStrictContext<TableContextValue>('Table')

export const TableHeaderCellContext = createContext<string | undefined>(undefined)
