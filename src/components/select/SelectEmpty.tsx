import { Div, type DivProps, useProps } from '../../system'
import { useSelectContext } from './context'

export type SelectEmptyProps = DivProps<'div'>

export default function SelectEmpty(props: SelectEmptyProps) {
  const rest = useProps('Select', props, 'empty')
  const { loading, freeSolo, filtered } = useSelectContext()

  if (loading || freeSolo || filtered.length) return null

  return <Div themeKey="Select" slot="empty" {...rest} />
}
