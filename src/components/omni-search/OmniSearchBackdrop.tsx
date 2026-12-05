import { usePresence } from '../../hook/use-presence'
import { Div, type DivProps, Portal, useProps } from '../../system'
import { mergeRefs } from '../../utils/merge-refs'
import { useOmniSearchContext } from './context'

export type OmniSearchBackdropState = {
  open: boolean
  closed: boolean
}

export type OmniSearchBackdropProps = DivProps<'div', OmniSearchBackdropState> & {
  container?: Element | null
}

export default function OmniSearchBackdrop(props: OmniSearchBackdropProps) {
  const { container, ref, ...rest } = useProps('OmniSearch', props, 'backdrop')
  const { open } = useOmniSearchContext()
  const presence = usePresence(open)

  if (!presence.mounted) return null

  return (
    <Portal container={container}>
      <Div
        themeKey="OmniSearch"
        slot="backdrop"
        state={{ open, closed: !open }}
        base={{ position: 'fixed', inset: 0 }}
        {...rest}
        ref={mergeRefs(ref, presence.ref)}
      />
    </Portal>
  )
}
