import { Div, type DivProps, useProps } from '../../system'
import { useMeterContext } from './context'
import type { MeterRootState } from './MeterRoot'

export type MeterValueState = MeterRootState

export type MeterValueProps = DivProps<'span', MeterValueState>

export default function MeterValue(props: MeterValueProps) {
  const { children, ...rest } = useProps('Meter', props, 'value')
  const { state, text } = useMeterContext()

  return (
    <Div as="span" themeKey="Meter" slot="value" state={state} aria-hidden {...rest}>
      {children ?? text}
    </Div>
  )
}
