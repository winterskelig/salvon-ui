import { createStrictContext } from '../../utils/create-strict-context'
import type { ProgressRootState } from './ProgressRoot'

export type ProgressContextValue = {
  state: ProgressRootState
  text: string | null
  setLabelId: (id: string | undefined) => void
}

export const [ProgressContext, useProgressContext] = createStrictContext<ProgressContextValue>('Progress')
