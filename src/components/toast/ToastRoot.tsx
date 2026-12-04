import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { toast as sonner } from 'sonner'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { ToastContext, ToasterContext, type ToastType } from './context'

export type ToastRootState = {
  type: ToastType | undefined
  paused: boolean
}

export type ToastRootProps = DivProps<'div', ToastRootState> & {
  toastId: string | number
  type?: ToastType
  duration?: number
}

export default function ToastRoot(props: ToastRootProps) {
  const toaster = useContext(ToasterContext)
  const {
    toastId,
    type,
    duration = toaster.duration,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    ...rest
  } = useProps('Toast', props)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const paused = hovered || focused
  const remaining = useRef(duration)

  const context = useMemo(
    () => ({ type, duration, paused, close: () => void sonner.dismiss(toastId) }),
    [type, duration, paused, toastId],
  )

  useEffect(() => {
    remaining.current = duration
  }, [duration])

  useEffect(() => {
    // setTimeout fires immediately for Infinity
    if (paused || !duration || duration === Infinity) return

    const start = Date.now()
    const timer = setTimeout(() => sonner.dismiss(toastId), remaining.current)
    return () => {
      clearTimeout(timer)
      remaining.current -= Date.now() - start
    }
  }, [paused, duration, toastId])

  return (
    <ToastContext value={context}>
      <Div
        themeKey="Toast"
        state={{ type, paused }}
        {...rest}
        onPointerEnter={composeEventHandlers(onPointerEnter, () => setHovered(true))}
        onPointerLeave={composeEventHandlers(onPointerLeave, () => setHovered(false))}
        onFocus={composeEventHandlers(onFocus, () => setFocused(true))}
        onBlur={composeEventHandlers(onBlur, () => setFocused(false))}
      />
    </ToastContext>
  )
}
