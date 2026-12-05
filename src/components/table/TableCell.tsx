import { Div, type DivProps, useProps } from '../../system'

export type TableCellProps = DivProps<'td'>

export default function TableCell(props: TableCellProps) {
  const rest = useProps('Table', props, 'cell')

  return <Div as="td" themeKey="Table" slot="cell" {...rest} />
}
