import { Div, type DivProps, useProps } from '../../system'

export type TableLoadingProps = DivProps<'td'>

export default function TableLoading(props: TableLoadingProps) {
  const rest = useProps('Table', props, 'loading')

  return (
    <tr>
      {/* 1000 is the highest colspan browsers honour, so the cell spans the table whatever its column count */}
      <Div as="td" themeKey="Table" slot="loading" colSpan={1000} {...rest} />
    </tr>
  )
}
