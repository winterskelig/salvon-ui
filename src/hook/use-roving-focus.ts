import { type KeyboardEvent, useEffect, useRef } from 'react'

export type RovingFocusOptions = {
  orientation?: 'horizontal' | 'vertical' | 'both'
  loop?: boolean
  tabStop?: boolean
}

const steps: Record<string, Record<string, number>> = {
  horizontal: { ArrowLeft: -1, ArrowRight: 1 },
  vertical: { ArrowUp: -1, ArrowDown: 1 },
  both: { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 },
}

const enabled = (el: HTMLElement) => !el.matches(':disabled, [aria-disabled="true"]')

// items of a nested group (accordion inside a tab panel, toggle group inside an accordion) belong to that group only
function getItems(group: HTMLElement) {
  return Array.from(group.querySelectorAll<HTMLElement>('[data-roving-item]')).filter(
    (el) => el.closest('[data-roving-group]') === group,
  )
}

export function useRovingFocus({ orientation = 'both', loop = true, tabStop = true }: RovingFocusOptions = {}) {
  const ref = useRef<HTMLElement>(null)
  const attached = useRef<{ group: HTMLElement | null; tabStop: boolean; detach?: () => void }>({
    group: null,
    tabStop,
  })

  useEffect(() => () => attached.current.detach?.(), [])

  // no deps on purpose: the group may mount long after the hook (a popup), so every commit checks for a new node
  useEffect(() => {
    const group = ref.current
    if (group === attached.current.group && tabStop === attached.current.tabStop) return
    attached.current.detach?.()
    attached.current = { group, tabStop }
    if (!group) return
    group.setAttribute('data-roving-group', '')
    if (!tabStop) return

    let last: Element | null = null
    const sync = (focused: Element | null) => {
      const items = getItems(group)
      const candidates = items.filter(enabled)
      if (candidates.some((el) => el === focused)) last = focused
      const stop =
        candidates.find((el) => el === focused) ??
        candidates.find((el) => el.dataset.rovingItem === 'active') ??
        candidates.find((el) => el === last) ??
        candidates[0]
      for (const el of items) el.tabIndex = el === stop ? 0 : -1
    }
    const onFocusIn = (event: FocusEvent) => sync(event.target as Element)
    const onFocusOut = (event: FocusEvent) => sync(event.relatedTarget as Element | null)
    const observer = new MutationObserver(() => sync(document.activeElement))

    sync(document.activeElement)
    group.addEventListener('focusin', onFocusIn)
    group.addEventListener('focusout', onFocusOut)
    observer.observe(group, {
      subtree: true,
      childList: true,
      attributeFilter: ['data-roving-item', 'disabled', 'aria-disabled'],
    })
    attached.current.detach = () => {
      group.removeEventListener('focusin', onFocusIn)
      group.removeEventListener('focusout', onFocusOut)
      observer.disconnect()
    }
  })

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const items = getItems(event.currentTarget).filter(enabled)
    const index = items.indexOf(event.target as HTMLElement)
    if (index === -1) return

    let next: number
    if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = items.length - 1
    else {
      const step = steps[orientation][event.key]
      if (!step) return
      next = index + step
      if (loop) next = (next + items.length) % items.length
    }
    event.preventDefault()
    items[next]?.focus()
  }

  return { ref, onKeyDown }
}
