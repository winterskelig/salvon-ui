import type { PointerEvent } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { useSliderContext } from './context'
import type { SliderRootState } from './SliderRoot'

export type SliderTrackState = SliderRootState

export type SliderTrackProps = DivProps<'div', SliderTrackState>

export default function SliderTrack(props: SliderTrackProps) {
  const { onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onMouseDown, ...rest } = useProps(
    'Slider',
    props,
    'track',
  )
  const { values, min, max, state, active, thumbs, setDragging, setThumbValue, commit } = useSliderContext()

  const valueAt = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const ratio =
      state.orientation === 'vertical'
        ? (rect.bottom - event.clientY) / rect.height
        : (event.clientX - rect.left) / rect.width
    return min + ratio * (max - min)
  }

  const end = () => {
    if (!state.dragging) return
    setDragging(false)
    commit()
  }

  return (
    <Div
      themeKey="Slider"
      slot="track"
      state={state}
      base={{ position: 'relative', touchAction: 'none' }}
      {...rest}
      onPointerDown={composeEventHandlers(onPointerDown, (event: PointerEvent<HTMLDivElement>) => {
        if (state.disabled || event.button !== 0) return
        const raw = valueAt(event)
        let index = 0
        values.forEach((value, i) => {
          const distance = Math.abs(value - raw)
          const best = Math.abs(values[index] - raw)
          // overlapping thumbs: take the one that is free to move towards the pointer
          if (distance < best || (distance === best && raw > value)) index = i
        })
        event.currentTarget.setPointerCapture(event.pointerId)
        setDragging(true)
        setThumbValue(index, raw)
        thumbs.current[index]?.focus()
      })}
      onPointerMove={composeEventHandlers(onPointerMove, (event: PointerEvent<HTMLDivElement>) => {
        if (state.dragging) setThumbValue(active.current, valueAt(event))
      })}
      onPointerUp={composeEventHandlers(onPointerUp, end)}
      onPointerCancel={composeEventHandlers(onPointerCancel, end)}
      // the default mousedown action would move focus off the thumb focused in pointerdown
      onMouseDown={composeEventHandlers(onMouseDown, (event) => event.preventDefault())}
    />
  )
}
