import { Div, type DivProps, useProps } from '../../system'
import { useCheckboxContext } from './CheckboxContext'
import type { CheckboxRootState } from './CheckboxRoot'

export type CheckboxIndicatorState = CheckboxRootState

export type CheckboxIndicatorProps = DivProps<'span', CheckboxIndicatorState>

export default function CheckboxIndicator(props: CheckboxIndicatorProps) {
  const rest = useProps('Checkbox', props, 'indicator')
  const state = useCheckboxContext()

  if (!state.checked && !state.indeterminate) return null

  return <Div as="span" themeKey="Checkbox" slot="indicator" state={state} {...rest} />
}
