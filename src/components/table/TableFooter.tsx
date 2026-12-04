import { Div, type DivProps, useProps } from '../../system'

export type TableFooterProps = DivProps<'tfoot'>

export default function TableFooter(props: TableFooterProps) {
  const rest = useProps('Table', props, 'footer')

  return <Div as="tfoot" themeKey="Table" slot="footer" {...rest} />
}
