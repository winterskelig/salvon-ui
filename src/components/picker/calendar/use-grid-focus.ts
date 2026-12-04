import { useLayoutEffect, useRef } from 'react'
import { useCalendarContext } from './context'

export function useGridFocus() {
  const { restoreFocus } = useCalendarContext()
  const ref = useRef<HTMLDivElement>(null)
  const pending = useRef<string | null>(null)

  const find = (id: string) => ref.current?.querySelector<HTMLElement>(`[data-date="${id}"]`)

  // the target cell may only exist after the visible month changes; then it is focused by the effect below
  const focusCell = (id: string) => {
    const cell = find(id)
    if (cell) cell.focus()
    else pending.current = id
  }

  useLayoutEffect(() => {
    if (!ref.current) return
    if (pending.current) {
      find(pending.current)?.focus()
      pending.current = null
    } else if (restoreFocus.current) {
      // the cell or view button that had focus was unmounted by a view switch
      restoreFocus.current = false
      ref.current.querySelector<HTMLElement>('[tabindex="0"]')?.focus()
    }
  })

  return { ref, focusCell }
}
