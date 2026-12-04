import { Div, type DivProps, useProps } from '../../system'
import { useSelectContext } from './context'

export type SelectLoadingProps = DivProps<'div'>

export default function SelectLoading(props: SelectLoadingProps) {
  const rest = useProps('Select', props, 'loading')
  const { loading, filtered } = useSelectContext()

  if (!loading || filtered.length) return null

  return <Div themeKey="Select" slot="loading" {...rest} />
}
