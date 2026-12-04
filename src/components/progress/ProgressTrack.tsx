import { Div, type DivProps, useProps } from '../../system'
import { useProgressContext } from './context'
import type { ProgressRootState } from './ProgressRoot'

export type ProgressTrackState = ProgressRootState

export type ProgressTrackProps = DivProps<'div', ProgressTrackState>

export default function ProgressTrack(props: ProgressTrackProps) {
  const rest = useProps('Progress', props, 'track')
  const { state } = useProgressContext()

  return <Div themeKey="Progress" slot="track" state={state} {...rest} />
}
