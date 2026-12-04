import type { RefObject } from 'react'
import { createStrictContext } from '../../utils/create-strict-context'
import type { SliderRootState } from './SliderRoot'

export type SliderContextValue = {
  values: number[]
  min: number
  max: number
  step: number
  name?: string
  state: SliderRootState
  active: RefObject<number>
  thumbs: RefObject<(HTMLElement | null)[]>
  setDragging: (dragging: boolean) => void
  setThumbValue: (index: number, value: number) => boolean
  commit: () => void
}

export const [SliderContext, useSliderContext] = createStrictContext<SliderContextValue>('Slider')

export function toPercent(value: number, min: number, max: number) {
  return max > min ? ((value - min) / (max - min)) * 100 : 0
}
