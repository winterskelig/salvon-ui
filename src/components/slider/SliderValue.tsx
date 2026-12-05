import { Div, type DivProps, useProps } from '../../system'
import { useSliderContext } from './context'
import type { SliderRootState } from './SliderRoot'

export type SliderValueState = SliderRootState

export type SliderValueProps = DivProps<'output', SliderValueState> & {
  index?: number
}

export default function SliderValue(props: SliderValueProps) {
  const { index, children, ...rest } = useProps('Slider', props, 'value')
  const { values, state } = useSliderContext()

  return (
    <Div as="output" themeKey="Slider" slot="value" state={state} aria-live="off" {...rest}>
      {children ?? (index === undefined ? values.join(' – ') : values[index])}
    </Div>
  )
}
