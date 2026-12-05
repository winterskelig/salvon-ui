import { Div, type DivProps, useProps } from '../../system'
import { type AvatarState, useAvatarContext } from './context'

export type AvatarFallbackProps = DivProps<'span', AvatarState>

export default function AvatarFallback(props: AvatarFallbackProps) {
  const rest = useProps('Avatar', props, 'fallback')
  const { status } = useAvatarContext()

  if (status === 'loaded') return null

  return <Div as="span" themeKey="Avatar" slot="fallback" state={{ status }} {...rest} />
}
