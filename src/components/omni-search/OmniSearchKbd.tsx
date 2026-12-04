import { Div, type DivProps, useProps } from '../../system'

export type OmniSearchKbdProps = DivProps<'kbd'>

export default function OmniSearchKbd(props: OmniSearchKbdProps) {
  const rest = useProps('OmniSearch', props, 'kbd')

  return <Div as="kbd" themeKey="OmniSearch" slot="kbd" {...rest} />
}
