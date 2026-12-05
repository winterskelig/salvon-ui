import { Div, type DivProps, useProps } from '../../system'
import { useOmniSearchContext } from './context'

export type OmniSearchLoadingProps = DivProps<'div'>

export default function OmniSearchLoading(props: OmniSearchLoadingProps) {
  const rest = useProps('OmniSearch', props, 'loading')
  const { loading } = useOmniSearchContext()

  if (!loading) return null

  return <Div themeKey="OmniSearch" slot="loading" {...rest} />
}
