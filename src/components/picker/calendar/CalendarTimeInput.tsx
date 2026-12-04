import type { ChangeEvent, FocusEvent, KeyboardEvent, MouseEvent } from 'react'
import { Div, type DivProps, useProps } from '../../../system'
import { composeEventHandlers } from '../../../utils/compose-event-handlers'
import { mergeRefs } from '../../../utils/merge-refs'
import { useCalendarTimeContext, useCalendarTimeStepContext } from './context'

export type CalendarTimeInputState = {
  disabled: boolean
}

export type CalendarTimeInputProps = Omit<DivProps<'input', CalendarTimeInputState>, 'value' | 'defaultValue'>

export default function CalendarTimeInput(props: CalendarTimeInputProps) {
  const { ref, onChange, onMouseUp, onFocus, onBlur, onKeyDown, ...rest } = useProps('Calendar', props, 'timeInput')
  const { inputRef, text, disabled, setDraft, commitDraft, selectSectionAt, moveSection, setFocused } =
    useCalendarTimeContext()
  const { step } = useCalendarTimeStepContext()

  return (
    <Div
      as="input"
      themeKey="Calendar"
      slot="timeInput"
      state={{ disabled }}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      disabled={disabled}
      {...rest}
      ref={mergeRefs(ref, inputRef)}
      value={text}
      onChange={composeEventHandlers(onChange, (e: ChangeEvent<HTMLInputElement>) => setDraft(e.currentTarget.value))}
      onMouseUp={composeEventHandlers(onMouseUp, (e: MouseEvent<HTMLInputElement>) =>
        selectSectionAt(e.currentTarget.selectionStart ?? 0),
      )}
      onFocus={composeEventHandlers(onFocus, (e: FocusEvent<HTMLInputElement>) => {
        setFocused(true)
        selectSectionAt(e.currentTarget.selectionStart ?? 0)
      })}
      onBlur={composeEventHandlers(onBlur, (e: FocusEvent<HTMLInputElement>) => {
        setFocused(false)
        commitDraft(e.currentTarget.value)
      })}
      onKeyDown={composeEventHandlers(onKeyDown, (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') return e.currentTarget.blur()
        const stepBy = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0
        const moveBy = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
        if (!stepBy && !moveBy) return
        e.preventDefault()
        if (stepBy) step(stepBy)
        else if (moveBy) moveSection(moveBy)
      })}
    />
  )
}
