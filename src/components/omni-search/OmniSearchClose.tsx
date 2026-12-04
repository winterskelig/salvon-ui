import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { useOmniSearchContext } from './context'

export type OmniSearchCloseProps = DivProps<'button'>

export default function OmniSearchClose(props: OmniSearchCloseProps) {
  const { onClick, ...rest } = useProps('OmniSearch', props, 'close')
  const { setOpen } = useOmniSearchContext()

  return (
    <Div
      as="button"
      themeKey="OmniSearch"
      slot="close"
      type="button"
      {...rest}
      onClick={composeEventHandlers(onClick, () => setOpen(false))}
    />
  )
}
