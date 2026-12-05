import { Div, type DivProps, useProps } from '../../system'
import OmniSearchKbd from './OmniSearchKbd'

export type OmniSearchShortcutProps = DivProps<'span'> & {
  keys: string
}

export default function OmniSearchShortcut(props: OmniSearchShortcutProps) {
  const { keys, children, ...rest } = useProps('OmniSearch', props, 'shortcut')

  return (
    <Div as="span" themeKey="OmniSearch" slot="shortcut" {...rest}>
      {children ?? keys.split('→').map((key, index) => <OmniSearchKbd key={index}>{key.trim()}</OmniSearchKbd>)}
    </Div>
  )
}
