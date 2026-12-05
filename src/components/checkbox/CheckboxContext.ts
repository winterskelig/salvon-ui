import { createStrictContext } from '../../utils/create-strict-context'
import type { CheckboxRootState } from './CheckboxRoot'

export const [CheckboxContext, useCheckboxContext] = createStrictContext<CheckboxRootState>('Checkbox')
