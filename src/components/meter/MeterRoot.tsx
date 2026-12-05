import { useState } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { MeterContext } from './context'

export type MeterRootState = {
  percent: number
}

export type MeterRootProps = DivProps<'div', MeterRootState> & {
  value: number
  min?: number
  max?: number
  format?: (value: number) => string
}

export default function MeterRoot(props: MeterRootProps) {
  const { value, min = 0, max = 100, format, ...rest } = useProps('Meter', props)
  const [labelId, setLabelId] = useState<string>()
  const percent = max > min ? Math.min(Math.max(((value - min) / (max - min)) * 100, 0), 100) : 0
  const state = { percent }
  const valueText = format?.(value)

  return (
    <MeterContext value={{ state, text: valueText ?? `${Math.round(percent)}%`, setLabelId }}>
      <Div
        themeKey="Meter"
        state={state}
        role="meter"
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={valueText}
        aria-labelledby={labelId}
        {...rest}
      />
    </MeterContext>
  )
}
