import { useState } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { AvatarContext, type AvatarState, type AvatarStatus } from './context'

export type AvatarRootProps = DivProps<'span', AvatarState>

export default function AvatarRoot(props: AvatarRootProps) {
  const [status, setStatus] = useState<AvatarStatus>('idle')

  return (
    <AvatarContext value={{ status, setStatus }}>
      <Div as="span" themeKey="Avatar" state={{ status }} {...useProps('Avatar', props)} />
    </AvatarContext>
  )
}
