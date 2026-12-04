import { type RefObject, useEffect } from 'react'

export const tabbable = ['a[href]', 'button', 'input', 'select', 'textarea', '[tabindex]']
  .map((selector) => `${selector}:not([disabled]):not([tabindex="-1"])`)
  .join(', ')

const traps: HTMLElement[] = []

export function useFocusTrap(ref: RefObject<HTMLElement | null>, enabled = true) {
  useEffect(() => {
    const node = ref.current
    if (!enabled || !node) return
    const previous = document.activeElement as HTMLElement | null
    const items = () => [...node.querySelectorAll<HTMLElement>(tabbable)]
    traps.push(node)
    if (!node.contains(previous)) (items()[0] ?? node).focus({ preventScroll: true })

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Tab' || traps.at(-1) !== node) return
      const list = items()
      const active = document.activeElement
      const edge = event.shiftKey ? list[0] : list.at(-1)
      if (node.contains(active) && active !== edge && active !== node) return
      event.preventDefault()
      ;((event.shiftKey ? list.at(-1) : list[0]) ?? node).focus()
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      traps.splice(traps.indexOf(node), 1)
      document.removeEventListener('keydown', onKeyDown)
      previous?.focus()
    }
  }, [ref, enabled])
}
