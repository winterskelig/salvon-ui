import { Div, type DivProps, useProps } from '../../system'
import { useMeterContext } from './context'
import type { MeterRootState } from './MeterRoot'

export type MeterIndicatorState = MeterRootState

export type MeterIndicatorProps = DivProps<'div', MeterIndicatorState>

export default function MeterIndicator(props: MeterIndicatorProps) {
  const { style, ...rest } = useProps('Meter', props, 'indicator')
  const { state } = useMeterContext()

  return (
    <Div themeKey="Meter" slot="indicator" state={state} {...rest} style={{ width: `${state.percent}%`, ...style }} />
  )
}
