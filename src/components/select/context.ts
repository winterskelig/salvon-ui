import type { RefObject, SyntheticEvent } from 'react'
import { createStrictContext } from '../../utils/create-strict-context'
import type { SelectOption } from './SelectRoot'

type Value = string | number

// the highlight lives outside React state: moving it re-renders only the two options whose snapshot flips, never the list
export function createHighlight() {
  let current: Value | null = null
  const listeners = new Set<() => void>()

  return {
    get: () => current,
    set(next: Value | null) {
      if (next === current) return
      current = next
      listeners.forEach((listener) => listener())
    },
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

export type SelectMove = 'next' | 'prev' | 'first' | 'last'

export type SelectContextValue = {
  multiple: boolean
  disabled: boolean
  error: boolean
  loading: boolean
  clearable: boolean
  freeSolo: boolean
  open: boolean
  focused: boolean
  tagged: boolean
  text: string
  selected: SelectOption<any>[]
  filtered: SelectOption<any>[]
  indexOf: Map<Value, number>
  highlight: ReturnType<typeof createHighlight>
  listId: string
  controlRef: RefObject<HTMLDivElement | null>
  inputRef: RefObject<HTMLInputElement | null>
  isSelected: (option: SelectOption<any>) => boolean
  isDisabled: (option: SelectOption<any>) => boolean
  show: () => void
  hide: () => void
  move: (to: SelectMove) => void
  setQuery: (text: string | null) => void
  setFocused: (focused: boolean) => void
  setTagged: (tagged: boolean) => void
  select: (option: SelectOption<any>, event: SyntheticEvent) => void
  remove: (option: SelectOption<any>, event: SyntheticEvent) => void
  clear: (event: SyntheticEvent) => void
  create: (event: SyntheticEvent, reason: 'createOption' | 'blur') => boolean
}

export const [SelectContext, useSelectContext] = createStrictContext<SelectContextValue>('Select')
