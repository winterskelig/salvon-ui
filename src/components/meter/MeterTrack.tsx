import { Div, type DivProps, useProps } from '../../system'
import { useMeterContext } from './context'
import type { MeterRootState } from './MeterRoot'

export type MeterTrackState = MeterRootState

export type MeterTrackProps = DivProps<'div', MeterTrackState>

export default function MeterTrack(props: MeterTrackProps) {
  const rest = useProps('Meter', props, 'track')
  const { state } = useMeterContext()

  return <Div themeKey="Meter" slot="track" state={state} {...rest} />
}
