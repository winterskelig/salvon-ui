import type { ChangeEvent, KeyboardEvent } from 'react'
import { Div, type DivProps, useProps } from '../../../system'
import { composeEventHandlers } from '../../../utils/compose-event-handlers'
import { mergeRefs } from '../../../utils/merge-refs'
import { useCalendarTimeColumnContext, useCalendarTimeStepContext } from './context'

export type CalendarTimeColumnInputState = {
  disabled: boolean
}

export type CalendarTimeColumnInputProps = Omit<
  DivProps<'input', CalendarTimeColumnInputState>,
  'value' | 'defaultValue'
>

export default function CalendarTimeColumnInput(props: CalendarTimeColumnInputProps) {
  const { ref, onChange, onFocus, onBlur, onKeyDown, ...rest } = useProps('Calendar', props, 'timeColumnInput')
  const { inputRef, text, label, disabled, readOnly, focus, blur, type } = useCalendarTimeColumnContext()
  const { step } = useCalendarTimeStepContext()

  return (
    <Div
      as="input"
      themeKey="Calendar"
      slot="timeColumnInput"
      state={{ disabled }}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      maxLength={2}
      aria-label={label}
      disabled={disabled}
      readOnly={readOnly}
      {...rest}
      ref={mergeRefs(ref, inputRef)}
      value={text}
      onChange={composeEventHandlers(onChange, (e: ChangeEvent<HTMLInputElement>) => type(e.currentTarget.value))}
      onFocus={composeEventHandlers(onFocus, focus)}
      onBlur={composeEventHandlers(onBlur, blur)}
      onKeyDown={composeEventHandlers(onKeyDown, (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') return e.currentTarget.blur()
        if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
        e.preventDefault()
        step(e.key === 'ArrowUp' ? 1 : -1)
      })}
    />
  )
}
