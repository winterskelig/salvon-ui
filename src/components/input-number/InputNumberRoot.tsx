import { useState } from 'react'
import { useControllableState } from '../../hook/use-controllable-state'
import { Div, type DivProps, useProps } from '../../system'
import { InputNumberContext } from './context'
import { clamp, decimals, format, parse, sanitize } from './number'

export type InputNumberRootState = {
  disabled: boolean
  readOnly: boolean
}

export type InputNumberRootProps = Omit<DivProps<'div', InputNumberRootState>, 'defaultValue'> & {
  value?: number | null
  defaultValue?: number | null
  onValueChange?: (value: number | null) => void
  min?: number
  max?: number
  step?: number
  precision?: number
  decimalSeparator?: 'dot' | 'both'
  disabled?: boolean
  readOnly?: boolean
}

export default function InputNumberRoot(props: InputNumberRootProps) {
  const {
    value: valueProp,
    defaultValue = null,
    onValueChange,
    min,
    max,
    step = 1,
    precision,
    decimalSeparator = 'dot',
    disabled = false,
    readOnly = false,
    ...rest
  } = useProps('InputNumber', props)
  const [value, setValue] = useControllableState<number | null>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  })
  // null = not editing, the input shows the formatted value
  const [draft, setDraft] = useState<string | null>(null)
  const [comma, setComma] = useState(false)
  const keepComma = decimalSeparator === 'both'

  const fit = (n: number) => clamp(precision === undefined ? n : Number(n.toFixed(precision)), min, max)

  const set = (next: number | null) => {
    setDraft(null)
    if (next !== value) setValue(next)
  }

  const type = (text: string) => {
    setDraft(text)
    const n = parse(text)
    if (n !== value) setValue(n)
  }

  const commit = () => {
    if (draft === null) return
    if (keepComma && /[.,]/.test(draft)) setComma(draft.includes(','))
    const n = parse(draft)
    set(n === null ? null : fit(n))
  }

  const stepBy = (direction: 1 | -1) => {
    if (disabled || readOnly) return
    const from = (draft === null ? value : parse(draft)) ?? 0
    // toFixed drops float noise like 0.1 + 0.2
    const digits = precision ?? Math.max(decimals(from), decimals(step))
    set(fit(Number((from + direction * step).toFixed(digits))))
  }

  return (
    <InputNumberContext
      value={{
        value,
        text: draft ?? format(value, precision, keepComma && comma),
        min,
        max,
        disabled,
        readOnly,
        sanitize: (raw) =>
          sanitize(raw, { negative: min === undefined || min < 0, integer: precision === 0, keepComma }),
        type,
        commit,
        stepBy,
      }}
    >
      <Div themeKey="InputNumber" state={{ disabled, readOnly }} role="group" {...rest} />
    </InputNumberContext>
  )
}
