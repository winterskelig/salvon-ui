import { createStrictContext } from '../../utils/create-strict-context'
import type { RadioRootState } from './RadioRoot'

export const [RadioContext, useRadioContext] = createStrictContext<RadioRootState>('Radio')
