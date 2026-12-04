import { Div, type DivProps, useProps } from '../../system'
import { useProgressContext } from './context'
import type { ProgressRootState } from './ProgressRoot'

export type ProgressValueState = ProgressRootState

export type ProgressValueProps = DivProps<'span', ProgressValueState>

export default function ProgressValue(props: ProgressValueProps) {
  const { children, ...rest } = useProps('Progress', props, 'value')
  const { state, text } = useProgressContext()

  return (
    <Div as="span" themeKey="Progress" slot="value" state={state} aria-hidden {...rest}>
      {children ?? text}
    </Div>
  )
}
