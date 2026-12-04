import { Div, type DivProps, useProps } from '../../system'
import { toPercent, useSliderContext } from './context'
import type { SliderRootState } from './SliderRoot'

export type SliderIndicatorState = SliderRootState

export type SliderIndicatorProps = DivProps<'div', SliderIndicatorState>

export default function SliderIndicator(props: SliderIndicatorProps) {
  const { style, ...rest } = useProps('Slider', props, 'indicator')
  const { values, min, max, state } = useSliderContext()
  const vertical = state.orientation === 'vertical'
  const start = values.length > 1 ? toPercent(values[0], min, max) : 0
  const size = `${toPercent(values[values.length - 1], min, max) - start}%`

  return (
    <Div
      themeKey="Slider"
      slot="indicator"
      state={state}
      base={{ position: 'absolute', [vertical ? 'width' : 'height']: '100%' }}
      {...rest}
      style={{ ...(vertical ? { bottom: `${start}%`, height: size } : { left: `${start}%`, width: size }), ...style }}
    />
  )
}
