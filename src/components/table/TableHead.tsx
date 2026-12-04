import { Div, type DivProps, useProps } from '../../system'

export type TableHeadProps = DivProps<'thead'>

export default function TableHead(props: TableHeadProps) {
  const rest = useProps('Table', props, 'head')

  return <Div as="thead" themeKey="Table" slot="head" {...rest} />
}
