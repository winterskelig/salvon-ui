import { type ReactNode, useEffect, useId, useMemo, useRef, useState } from 'react'
import { useControllableState } from '../../hook/use-controllable-state'
import { useProps } from '../../system'
import { OmniSearchContext, createActiveStore } from './context'
import type { OmniSearchGroupType, OmniSearchItemType } from './types'

export type OmniSearchRootProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  query?: string
  onQueryChange?: (query: string) => void
  items?: OmniSearchItemType[]
  groups?: OmniSearchGroupType[]
  limit?: number
  loading?: boolean
  disableFilter?: boolean
  shortcut?: string | false
  children?: ReactNode
}

const none: OmniSearchItemType[] = []

function matches(event: KeyboardEvent, shortcut: string) {
  const keys = shortcut.toLowerCase().split('+')
  const key = keys.pop()
  return (
    event.key.toLowerCase() === key &&
    keys.includes('mod') === (event.metaKey || event.ctrlKey) &&
    keys.includes('shift') === event.shiftKey &&
    keys.includes('alt') === event.altKey
  )
}

export default function OmniSearchRoot(props: OmniSearchRootProps) {
  const {
    open,
    defaultOpen = false,
    onOpenChange,
    query,
    onQueryChange,
    items = none,
    groups,
    limit,
    loading = false,
    disableFilter = false,
    shortcut = 'mod+k',
    children,
  } = useProps('OmniSearch', props)
  const [isOpen, setOpenState] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const [text, setQuery] = useControllableState({
    value: query,
    defaultValue: '',
    onChange: onQueryChange,
  })
  const [active] = useState(createActiveStore)
  const baseId = useId()
  const triggerRef = useRef<HTMLElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const visible = useMemo(() => {
    const source: OmniSearchGroupType[] = groups?.length ? groups : [{ key: '', label: null, items }]
    const q = text.trim().toLowerCase()
    let left = limit ?? Infinity

    return source
      .map((group) => {
        const matched =
          q && !disableFilter ? group.items.filter((item) => item.searchName.toLowerCase().includes(q)) : group.items
        const sliced = matched.slice(0, Math.max(0, left))
        left -= sliced.length
        return { ...group, items: sliced }
      })
      .filter((group) => group.items.length)
  }, [groups, items, text, limit, disableFilter])
  const flat = useMemo(() => visible.flatMap((group) => group.items), [visible])
  const indexes = useMemo(() => new Map(flat.map((item, index) => [item.key, index])), [flat])

  useEffect(() => active.set(0), [active, text, flat.length])

  function setOpen(next: boolean) {
    if (next && !isOpen) {
      if (text) setQuery('')
      active.set(0)
    }
    setOpenState(next)
  }

  const latest = useRef(setOpen)
  latest.current = setOpen

  useEffect(() => {
    if (!shortcut) return

    function onKeyDown(event: KeyboardEvent) {
      if (!matches(event, shortcut as string)) return
      event.preventDefault()
      latest.current(true)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [shortcut])

  return (
    <OmniSearchContext
      value={{
        open: isOpen,
        setOpen,
        query: text,
        setQuery,
        groups: visible,
        flat,
        indexes,
        loading,
        active,
        baseId,
        triggerRef,
        inputRef,
      }}
    >
      {children}
    </OmniSearchContext>
  )
}
