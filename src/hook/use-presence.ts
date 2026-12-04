import { useEffect, useRef, useState } from 'react'

export function usePresence<T extends HTMLElement = HTMLElement>(open: boolean) {
  const [mounted, setMounted] = useState(open)
  const ref = useRef<T | null>(null)

  if (open && !mounted) setMounted(true)

  useEffect(() => {
    if (open || !mounted) return
    // getAnimations flushes styles, so exit transitions started by this commit's data-closed are already listed
    const animations = ref.current?.getAnimations?.() ?? []
    if (!animations.length) return setMounted(false)

    let cancelled = false
    Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (!cancelled) setMounted(false)
    })
    return () => {
      cancelled = true
    }
  }, [open, mounted])

  return { mounted, ref }
}
