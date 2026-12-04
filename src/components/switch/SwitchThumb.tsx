import { Div, type DivProps, useProps } from '../../system'
import { useSwitchContext } from './SwitchContext'
import type { SwitchRootState } from './SwitchRoot'

export type SwitchThumbState = SwitchRootState

export type SwitchThumbProps = DivProps<'span', SwitchThumbState>

export default function SwitchThumb(props: SwitchThumbProps) {
  const rest = useProps('Switch', props, 'thumb')
  const state = useSwitchContext()

  return <Div as="span" themeKey="Switch" slot="thumb" state={state} {...rest} />
}
