import { createStrictContext } from '../../utils/create-strict-context'

export type RadioGroupContextValue = {
  value: string
  setValue: (value: string) => void
  name?: string
  disabled: boolean
}

export const [RadioGroupContext, useRadioGroupContext] = createStrictContext<RadioGroupContextValue>('RadioGroup')
