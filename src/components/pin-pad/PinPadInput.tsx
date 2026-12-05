import type { ChangeEvent, KeyboardEvent, MouseEvent } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { mergeRefs } from '../../utils/merge-refs'
import { usePinPadContext } from './context'

export type PinPadInputState = {
  filled: boolean
}

export type PinPadInputProps = Omit<DivProps<'input', PinPadInputState>, 'value' | 'defaultValue'> & {
  index: number
}

export default function PinPadInput(props: PinPadInputProps) {
  const { index, ref, onChange, onKeyDown, onClick, ...rest } = useProps('PinPad', props, 'input')
  const { cells, length, autoFocus, inputs, change, select } = usePinPadContext()
  const last = length - 1

  const clear = () => {
    const next = [...cells]
    next[index] = ''
    change(next)
  }

  return (
    <Div
      as="input"
      themeKey="PinPad"
      slot="input"
      state={{ filled: !!cells[index] }}
      type="text"
      autoComplete="off"
      autoFocus={autoFocus && index === 0}
      aria-label={`Character ${index + 1} of ${length}`}
      {...rest}
      ref={mergeRefs(ref, (node: HTMLInputElement | null) => {
        inputs.current[index] = node
      })}
      value={cells[index] ?? ''}
      onChange={composeEventHandlers(onChange, (e: ChangeEvent<HTMLInputElement>) => {
        const raw = e.currentTarget.value.toUpperCase()
        // the last cell keeps focus after typing, so the next key arrives as a second character and replaces the first
        const char = (index === last && raw.length > 1 ? raw[1] : raw[0]) ?? ''
        if (char === ' ') return

        const next = [...cells]
        next[index] = char
        if (char && index < last) select(index + 1)
        change(next)
      })}
      onKeyDown={composeEventHandlers(onKeyDown, (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'a' && (e.metaKey || e.ctrlKey)) {
          e.preventDefault()
          select(0)
        }
        if (e.key === 'Backspace' && index > 0) {
          e.preventDefault()
          // a filled last cell is cleared in place, every other cell steps back
          if (!cells[index] || index !== last) select(index - 1)
          if (cells[index]) clear()
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault()
          select(Math.max(index - 1, 0))
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault()
          select(Math.min(index + 1, last))
        }
      })}
      onClick={composeEventHandlers(onClick, (e: MouseEvent<HTMLInputElement>) => e.currentTarget.select())}
    />
  )
}
