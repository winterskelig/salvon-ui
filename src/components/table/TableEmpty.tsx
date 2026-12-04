import { Div, type DivProps, useProps } from '../../system'

export type TableEmptyProps = DivProps<'td'>

export default function TableEmpty(props: TableEmptyProps) {
  const rest = useProps('Table', props, 'empty')

  return (
    <tr>
      {/* 1000 is the highest colspan browsers honour, so the cell spans the table whatever its column count */}
      <Div as="td" themeKey="Table" slot="empty" colSpan={1000} {...rest} />
    </tr>
  )
}
