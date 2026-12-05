import { useLayoutEffect, useRef } from 'react'
import type { CSSObject } from '../../esixs'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { mergeRefs } from '../../utils/merge-refs'
import { type AvatarState, useAvatarContext } from './context'

export type AvatarImageProps = DivProps<'img', AvatarState>

// themed `display` would otherwise beat the user-agent [hidden] rule and show a broken image
const base: CSSObject = { '&[hidden]': { display: 'none' } }

export default function AvatarImage(props: AvatarImageProps) {
  const { ref, onLoad, onError, ...rest } = useProps('Avatar', props, 'image')
  const { status, setStatus } = useAvatarContext()
  const imgRef = useRef<HTMLImageElement>(null)
  const { src } = rest

  useLayoutEffect(() => {
    const img = imgRef.current
    if (!src) setStatus('error')
    // already settled before our handlers were attached (cache, hydration)
    else if (img?.complete) setStatus(img.naturalWidth > 0 ? 'loaded' : 'error')
    else setStatus('loading')

    return () => setStatus('idle')
  }, [src, setStatus])

  return (
    <Div
      as="img"
      themeKey="Avatar"
      slot="image"
      state={{ status }}
      base={base}
      hidden={status !== 'loaded'}
      {...rest}
      ref={mergeRefs(ref, imgRef)}
      onLoad={composeEventHandlers(onLoad, () => setStatus('loaded'))}
      onError={composeEventHandlers(onError, () => setStatus('error'))}
    />
  )
}
