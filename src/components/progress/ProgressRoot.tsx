import { useState } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { ProgressContext } from './context'

export type ProgressRootState = {
  percent: number | null
  complete: boolean
  indeterminate: boolean
  progressing: boolean
}

export type ProgressRootProps = DivProps<'div', ProgressRootState> & {
  value?: number | null
  min?: number
  max?: number
  format?: (value: number) => string
}

export default function ProgressRoot(props: ProgressRootProps) {
  const { value = null, min = 0, max = 100, format, ...rest } = useProps('Progress', props)
  const [labelId, setLabelId] = useState<string>()
  const percent =
    value === null ? null : max > min ? Math.min(Math.max(((value - min) / (max - min)) * 100, 0), 100) : 0
  const complete = value !== null && value >= max
  const state = { percent, complete, indeterminate: value === null, progressing: value !== null && !complete }
  const valueText = value === null ? undefined : format?.(value)

  return (
    <ProgressContext
      value={{ state, text: valueText ?? (percent === null ? null : `${Math.round(percent)}%`), setLabelId }}
    >
      <Div
        themeKey="Progress"
        state={state}
        role="progressbar"
        aria-valuenow={value ?? undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={valueText}
        aria-labelledby={labelId}
        {...rest}
      />
    </ProgressContext>
  )
}
