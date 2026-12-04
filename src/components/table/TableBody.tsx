import { Div, type DivProps, useProps } from '../../system'

export type TableBodyProps = DivProps<'tbody'>

export default function TableBody(props: TableBodyProps) {
  const rest = useProps('Table', props, 'body')

  return <Div as="tbody" themeKey="Table" slot="body" {...rest} />
}
