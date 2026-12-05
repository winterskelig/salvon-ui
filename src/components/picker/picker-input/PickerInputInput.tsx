import { type ChangeEvent, type FocusEvent, type KeyboardEvent, useLayoutEffect, useRef } from 'react'
import { Div, type DivProps, useProps } from '../../../system'
import { composeEventHandlers } from '../../../utils/compose-event-handlers'
import { mergeRefs } from '../../../utils/merge-refs'
import { usePickerInputContext } from './context'

export type PickerInputInputState = {
  disabled: boolean
}

export type PickerInputInputProps = Omit<DivProps<'input', PickerInputInputState>, 'value' | 'defaultValue'>

export default function PickerInputInput(props: PickerInputInputProps) {
  const { themeKey, text, placeholder, disabled, pendingSelection, setDraft, commitDraft, stepSection } =
    usePickerInputContext()
  const { ref, onChange, onBlur, onKeyDown, ...rest } = useProps(themeKey, props, 'input')
  const inputRef = useRef<HTMLInputElement>(null)

  // restores the section selection after an arrow step re-rendered the value
  useLayoutEffect(() => {
    const selection = pendingSelection.current
    if (selection && inputRef.current) {
      inputRef.current.setSelectionRange(selection[0], selection[1])
      pendingSelection.current = null
    }
  })

  return (
    <Div
      as="input"
      themeKey={themeKey}
      slot="input"
      state={{ disabled }}
      type="text"
      autoComplete="off"
      placeholder={placeholder}
      disabled={disabled}
      {...rest}
      ref={mergeRefs(ref, inputRef)}
      value={text}
      onChange={composeEventHandlers(onChange, (e: ChangeEvent<HTMLInputElement>) => setDraft(e.currentTarget.value))}
      onBlur={composeEventHandlers(onBlur, (e: FocusEvent<HTMLInputElement>) => commitDraft(e.currentTarget.value))}
      onKeyDown={composeEventHandlers(onKeyDown, (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') return commitDraft(e.currentTarget.value)
        if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
        e.preventDefault()
        stepSection(e.currentTarget.selectionStart ?? 0, e.key === 'ArrowUp' ? 1 : -1)
      })}
    />
  )
}
