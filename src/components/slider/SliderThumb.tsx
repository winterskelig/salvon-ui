import type { KeyboardEvent } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { mergeRefs } from '../../utils/merge-refs'
import { toPercent, useSliderContext } from './context'
import type { SliderRootState } from './SliderRoot'

export type SliderThumbState = SliderRootState

export type SliderThumbProps = DivProps<'span', SliderThumbState> & {
  index?: number
}

export default function SliderThumb(props: SliderThumbProps) {
  const { index = 0, ref, style, onKeyDown, ...rest } = useProps('Slider', props, 'thumb')
  const { values, min, max, step, name, state, thumbs, setThumbValue, commit } = useSliderContext()
  const vertical = state.orientation === 'vertical'
  const value = values[index]

  return (
    <>
      <Div
        as="span"
        themeKey="Slider"
        slot="thumb"
        state={state}
        base={{
          position: 'absolute',
          ...(vertical
            ? { left: '50%', transform: 'translate(-50%, 50%)' }
            : { top: '50%', transform: 'translate(-50%, -50%)' }),
        }}
        role="slider"
        tabIndex={state.disabled ? undefined : 0}
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-orientation={state.orientation}
        aria-disabled={state.disabled || undefined}
        {...rest}
        ref={mergeRefs(ref, (node: HTMLSpanElement | null) => {
          thumbs.current[index] = node
        })}
        style={{ [vertical ? 'bottom' : 'left']: `${toPercent(value, min, max)}%`, ...style }}
        onKeyDown={composeEventHandlers(onKeyDown, (event: KeyboardEvent<HTMLSpanElement>) => {
          if (state.disabled) return
          const page = step * 10
          const jump = event.shiftKey ? page : step
          const targets: Record<string, number> = {
            ArrowRight: value + jump,
            ArrowUp: value + jump,
            ArrowLeft: value - jump,
            ArrowDown: value - jump,
            PageUp: value + page,
            PageDown: value - page,
            Home: min,
            End: max,
          }
          if (!(event.key in targets)) return
          event.preventDefault()
          if (setThumbValue(index, targets[event.key])) commit()
        })}
      />
      {name && <input type="hidden" name={name} value={value} />}
    </>
  )
}
