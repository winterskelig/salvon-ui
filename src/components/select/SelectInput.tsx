import { type ChangeEvent, type FocusEvent, type KeyboardEvent, useSyncExternalStore } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { mergeRefs } from '../../utils/merge-refs'
import { useSelectContext } from './context'

export type SelectInputState = {
  open: boolean
  disabled: boolean
  error: boolean
}

export type SelectInputProps = DivProps<'input', SelectInputState>

export default function SelectInput(props: SelectInputProps) {
  const { ref, required, onChange, onKeyDown, onFocus, onBlur, ...rest } = useProps('Select', props, 'input')
  const {
    multiple,
    disabled,
    error,
    clearable,
    freeSolo,
    open,
    tagged,
    text,
    selected,
    filtered,
    indexOf,
    highlight,
    listId,
    inputRef,
    show,
    hide,
    move,
    setQuery,
    setFocused,
    select,
    remove,
    clear,
    create,
  } = useSelectContext()
  const active = useSyncExternalStore(highlight.subscribe, highlight.get, highlight.get)
  const index = active === null ? undefined : indexOf.get(active)

  return (
    <Div
      as="input"
      themeKey="Select"
      slot="input"
      state={{ open, disabled, error }}
      role="combobox"
      autoComplete="off"
      aria-autocomplete="list"
      aria-expanded={open}
      aria-controls={open ? listId : undefined}
      aria-activedescendant={open && index !== undefined ? `${listId}-${index}` : undefined}
      aria-invalid={error || undefined}
      {...rest}
      ref={mergeRefs(ref, inputRef)}
      value={text}
      disabled={disabled}
      required={required && !selected.length}
      onChange={composeEventHandlers(onChange, (event: ChangeEvent<HTMLInputElement>) => {
        const next = event.target.value
        if (!next && !multiple && clearable) return clear(event)
        setQuery(next)
        if (next) show()
      })}
      onKeyDown={composeEventHandlers(onKeyDown, (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.nativeEvent.isComposing) return

        switch (event.key) {
          case 'ArrowDown':
          case 'ArrowUp': {
            const down = event.key === 'ArrowDown'
            event.preventDefault()
            if (open) move(down ? 'next' : 'prev')
            else {
              show()
              if (highlight.get() === null) move(down ? 'first' : 'last')
            }
            break
          }
          case 'Home':
          case 'End':
            if (!open || freeSolo) break
            event.preventDefault()
            move(event.key === 'Home' ? 'first' : 'last')
            break
          case 'Enter':
            if (open && index !== undefined) {
              event.preventDefault()
              select(filtered[index], event)
            } else if (create(event, 'createOption')) event.preventDefault()
            break
          case 'Escape':
            // while open, Escape belongs to useDismiss in the popup, so only the topmost layer reacts
            if (!open && clearable) clear(event)
            break
          case 'Backspace':
            if (!text && selected.length && (multiple || tagged)) remove(selected[selected.length - 1], event)
            break
        }
      })}
      onFocus={composeEventHandlers(onFocus, () => setFocused(true))}
      onBlur={composeEventHandlers(onBlur, (event: FocusEvent<HTMLInputElement>) => {
        setFocused(false)
        if (!create(event, 'blur')) setQuery(null)
        hide()
      })}
    />
  )
}
