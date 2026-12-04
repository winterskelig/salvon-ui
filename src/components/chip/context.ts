import { createStrictContext } from '../../utils/create-strict-context'

export type ChipContextValue = {
  disabled: boolean
  onRemove?: () => void
}

export const [ChipContext, useChipContext] = createStrictContext<ChipContextValue>('Chip')
