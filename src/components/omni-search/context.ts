import { type RefObject, createContext } from 'react'
import { createStrictContext } from '../../utils/create-strict-context'
import type { OmniSearchGroupType, OmniSearchItemType } from './types'

export type ActiveStore = ReturnType<typeof createActiveStore>

// the highlighted index lives outside React state so a move re-renders only the rows whose highlight flips
export function createActiveStore() {
  let index = 0
  const listeners = new Set<() => void>()

  return {
    get: () => index,
    set(next: number) {
      if (next === index) return
      index = next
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

export type OmniSearchContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
  query: string
  setQuery: (query: string) => void
  groups: OmniSearchGroupType[]
  flat: OmniSearchItemType[]
  indexes: Map<string, number>
  loading: boolean
  active: ActiveStore
  baseId: string
  triggerRef: RefObject<HTMLElement | null>
  inputRef: RefObject<HTMLInputElement | null>
}

export const [OmniSearchContext, useOmniSearchContext] = createStrictContext<OmniSearchContextValue>('OmniSearch')

export const OmniSearchGroupContext = createContext<string | undefined>(undefined)
