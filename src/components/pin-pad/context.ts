import type { RefObject } from 'react'
import { createStrictContext } from '../../utils/create-strict-context'

export type PinPadContextValue = {
  cells: string[]
  length: number
  autoFocus: boolean
  inputs: RefObject<(HTMLInputElement | null)[]>
  change: (cells: string[]) => void
  select: (index: number) => void
}

export const [PinPadContext, usePinPadContext] = createStrictContext<PinPadContextValue>('PinPad')
