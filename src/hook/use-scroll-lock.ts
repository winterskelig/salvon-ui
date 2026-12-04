import { useEffect } from 'react'

let locks = 0
let previous = { overflow: '', paddingRight: '' }

export function useScrollLock(active = true) {
  useEffect(() => {
    if (!active) return
    const { style } = document.body

    if (locks++ === 0) {
      const scrollbar = window.innerWidth - document.documentElement.clientWidth
      previous = { overflow: style.overflow, paddingRight: style.paddingRight }
      style.overflow = 'hidden'
      // keeps the layout from shifting when the scrollbar disappears
      if (scrollbar > 0) style.paddingRight = `${parseFloat(getComputedStyle(document.body).paddingRight) + scrollbar}px`
    }

    return () => {
      if (--locks === 0) Object.assign(style, previous)
    }
  }, [active])
}
