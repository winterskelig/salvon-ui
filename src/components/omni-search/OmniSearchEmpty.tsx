import { Div, type DivProps, useProps } from '../../system'
import { useOmniSearchContext } from './context'

export type OmniSearchEmptyProps = DivProps<'div'>

export default function OmniSearchEmpty(props: OmniSearchEmptyProps) {
  const rest = useProps('OmniSearch', props, 'empty')
  const { flat } = useOmniSearchContext()

  if (flat.length) return null

  return <Div themeKey="OmniSearch" slot="empty" {...rest} />
}
