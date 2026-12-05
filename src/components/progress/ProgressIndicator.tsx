import { Div, type DivProps, useProps } from '../../system'
import { useProgressContext } from './context'
import type { ProgressRootState } from './ProgressRoot'

export type ProgressIndicatorState = ProgressRootState

export type ProgressIndicatorProps = DivProps<'div', ProgressIndicatorState>

export default function ProgressIndicator(props: ProgressIndicatorProps) {
  const { style, ...rest } = useProps('Progress', props, 'indicator')
  const { state } = useProgressContext()

  return (
    <Div
      themeKey="Progress"
      slot="indicator"
      state={state}
      {...rest}
      style={state.percent === null ? style : { width: `${state.percent}%`, ...style }}
    />
  )
}
