import { createStrictContext } from '../../utils/create-strict-context'

export type InputNumberContextValue = {
  value: number | null
  text: string
  min?: number
  max?: number
  disabled: boolean
  readOnly: boolean
  sanitize: (raw: string) => string
  type: (text: string) => void
  commit: () => void
  stepBy: (direction: 1 | -1) => void
}

export const [InputNumberContext, useInputNumberContext] = createStrictContext<InputNumberContextValue>('InputNumber')
