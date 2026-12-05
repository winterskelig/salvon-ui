import { type ChangeEvent, type KeyboardEvent, useSyncExternalStore } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { mergeRefs } from '../../utils/merge-refs'
import { useOmniSearchContext } from './context'

export type OmniSearchInputProps = DivProps<'input'>

export default function OmniSearchInput(props: OmniSearchInputProps) {
  const { ref, onChange, onKeyDown, ...rest } = useProps('OmniSearch', props, 'input')
  const { query, setQuery, flat, active, baseId, inputRef } = useOmniSearchContext()
  const index = useSyncExternalStore(active.subscribe, active.get, active.get)
  const activeId = flat[index] && `${baseId}-${flat[index].key}`

  function onKey(event: KeyboardEvent<HTMLInputElement>) {
    const count = flat.length
    const move = (next: number) => {
      if (!count) return
      event.preventDefault()
      active.set(next)
    }

    switch (event.key) {
      case 'Enter':
        event.preventDefault()
        // clicking the row keeps one selection path, and lets rows swapped for links navigate
        return activeId && document.getElementById(activeId)?.click()
      case 'ArrowDown':
        return move((index + 1) % count)
      case 'ArrowUp':
        return move((index - 1 + count) % count)
      case 'Home':
        return move(0)
      case 'End':
        return move(count - 1)
    }
  }

  return (
    <Div
      as="input"
      themeKey="OmniSearch"
      slot="input"
      role="combobox"
      aria-expanded
      aria-autocomplete="list"
      aria-controls={`${baseId}-list`}
      aria-activedescendant={activeId}
      autoComplete="off"
      {...rest}
      ref={mergeRefs(ref, inputRef)}
      value={query}
      onChange={composeEventHandlers(onChange, (event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value))}
      onKeyDown={composeEventHandlers(onKeyDown, onKey)}
    />
  )
}
