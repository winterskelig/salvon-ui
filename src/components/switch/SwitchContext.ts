import { createStrictContext } from '../../utils/create-strict-context'
import type { SwitchRootState } from './SwitchRoot'

export const [SwitchContext, useSwitchContext] = createStrictContext<SwitchRootState>('Switch')
