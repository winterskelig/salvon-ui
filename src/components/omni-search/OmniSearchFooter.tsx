import { Div, type DivProps, useProps } from '../../system'
import { useOmniSearchContext } from './context'

export type OmniSearchFooterState = {
  count: number
}

export type OmniSearchFooterProps = DivProps<'div', OmniSearchFooterState>

export default function OmniSearchFooter(props: OmniSearchFooterProps) {
  const rest = useProps('OmniSearch', props, 'footer')
  const { flat } = useOmniSearchContext()

  return <Div themeKey="OmniSearch" slot="footer" state={{ count: flat.length }} {...rest} />
}
