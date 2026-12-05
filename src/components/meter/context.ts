import { createStrictContext } from '../../utils/create-strict-context'
import type { MeterRootState } from './MeterRoot'

export type MeterContextValue = {
  state: MeterRootState
  text: string
  setLabelId: (id: string | undefined) => void
}

export const [MeterContext, useMeterContext] = createStrictContext<MeterContextValue>('Meter')
