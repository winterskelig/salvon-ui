import { type RefObject, useEffect, useRef } from 'react'

type Layer = { press: boolean }

const layers: Layer[] = []

export function useDismiss(opts: {
  enabled?: boolean
  inside?: RefObject<Element | null>[]
  onDismiss: (event: KeyboardEvent | PointerEvent) => void
}) {
  const { enabled = true } = opts
  const press = !!opts.inside
  const latest = useRef(opts)
  latest.current = opts

  useEffect(() => {
    if (!enabled) return
    const layer: Layer = { press }
    layers.push(layer)

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && layers.at(-1) === layer) latest.current.onDismiss(event)
    }

    function onPointerDown(event: PointerEvent) {
      // Escape-only layers (tooltips) must not shield the overlay below them from an outside press
      if (layers.filter((l) => l.press).at(-1) !== layer) return
      const target = event.target as Node
      if (latest.current.inside?.some((ref) => ref.current?.contains(target))) return
      latest.current.onDismiss(event)
    }

    document.addEventListener('keydown', onKeyDown)
    if (press) document.addEventListener('pointerdown', onPointerDown, true)
    return () => {
      layers.splice(layers.indexOf(layer), 1)
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown, true)
    }
  }, [enabled, press])
}
