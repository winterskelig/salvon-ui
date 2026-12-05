import { Div, type DivProps, useProps } from '../../system'
import { useRadioContext } from './context'

export type RadioIndicatorState = {
  checked: boolean
  disabled: boolean
}

export type RadioIndicatorProps = DivProps<'span', RadioIndicatorState>

export default function RadioIndicator(props: RadioIndicatorProps) {
  const rest = useProps('Radio', props, 'indicator')
  const state = useRadioContext()

  if (!state.checked) return null

  return <Div as="span" themeKey="Radio" slot="indicator" state={state} {...rest} />
}
