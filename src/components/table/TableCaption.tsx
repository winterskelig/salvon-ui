import { Div, type DivProps, useProps } from '../../system'

export type TableCaptionProps = DivProps<'caption'>

export default function TableCaption(props: TableCaptionProps) {
  const rest = useProps('Table', props, 'caption')

  return <Div as="caption" themeKey="Table" slot="caption" {...rest} />
}
