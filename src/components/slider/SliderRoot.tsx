import { useRef, useState } from 'react'
import { useControllableState } from '../../hook/use-controllable-state'
import { Div, type DivProps, useProps } from '../../system'
import { SliderContext } from './context'

export type SliderRootState = {
  orientation: 'horizontal' | 'vertical'
  disabled: boolean
  dragging: boolean
}

export type SliderRootProps = Omit<DivProps<'div', SliderRootState>, 'defaultValue'> & {
  value?: number | number[]
  defaultValue?: number | number[]
  onValueChange?: (value: number | number[], activeThumb: number) => void
  onValueCommit?: (value: number | number[]) => void
  min?: number
  max?: number
  step?: number
  orientation?: 'horizontal' | 'vertical'
  disabled?: boolean
  name?: string
}

function decimals(n: number) {
  return (String(n).split('.')[1] ?? '').length
}

export default function SliderRoot(props: SliderRootProps) {
  const {
    min = 0,
    max = 100,
    step = 1,
    value: valueProp,
    defaultValue = min,
    onValueChange,
    onValueCommit,
    orientation = 'horizontal',
    disabled = false,
    name,
    ...rest
  } = useProps('Slider', props)
  const active = useRef(0)
  const thumbs = useRef<(HTMLElement | null)[]>([])
  const [dragging, setDragging] = useState(false)
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: (next) => onValueChange?.(next, active.current),
  })
  // several pointer moves, or a keydown followed by commit, can run before the next render
  const latest = useRef(value)
  latest.current = value

  const setThumbValue = (index: number, raw: number) => {
    const current = latest.current
    const values = Array.isArray(current) ? [...current] : [current]
    // toFixed drops float noise like 0.1 * 3 = 0.30000000000000004
    const snapped = Number(
      (Math.round((raw - min) / step) * step + min).toFixed(Math.max(decimals(step), decimals(min))),
    )
    // neighbours are the limits: thumbs of a range never cross
    const next = Math.min(Math.max(snapped, values[index - 1] ?? min), values[index + 1] ?? max)
    active.current = index
    if (next === values[index]) return false

    values[index] = next
    latest.current = Array.isArray(current) ? values : next
    setValue(latest.current)
    return true
  }

  const state = { orientation, disabled, dragging }

  return (
    <SliderContext
      value={{
        values: Array.isArray(value) ? value : [value],
        min,
        max,
        step,
        name,
        state,
        active,
        thumbs,
        setDragging,
        setThumbValue,
        commit: () => onValueCommit?.(latest.current),
      }}
    >
      <Div themeKey="Slider" state={state} {...rest} />
    </SliderContext>
  )
}
