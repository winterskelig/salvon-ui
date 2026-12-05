import { useEffect, useRef } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { useContextMenuContext } from './context'

export type ContextMenuTriggerState = {
  open: boolean
}

export type ContextMenuTriggerProps = DivProps<'div', ContextMenuTriggerState>

export default function ContextMenuTrigger(props: ContextMenuTriggerProps) {
  const { onContextMenu, onPointerDown, onPointerMove, onPointerUp, onPointerCancel, ...rest } = useProps(
    'ContextMenu',
    props,
    'trigger',
  )
  const { open, openAt } = useContextMenuContext()
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const cancel = () => clearTimeout(timer.current)

  useEffect(() => cancel, [])

  return (
    <Div
      themeKey="ContextMenu"
      slot="trigger"
      state={{ open }}
      // iOS Safari fires no contextmenu event on long-press and shows its own callout instead
      base={{ WebkitTouchCallout: 'none' }}
      {...rest}
      onContextMenu={composeEventHandlers(onContextMenu, (event) => {
        cancel()
        event.preventDefault()
        openAt(event.clientX, event.clientY)
      })}
      onPointerDown={composeEventHandlers(onPointerDown, (event) => {
        if (event.pointerType === 'mouse') return
        const { clientX, clientY } = event
        cancel()
        timer.current = setTimeout(() => openAt(clientX, clientY), 700)
      })}
      onPointerMove={composeEventHandlers(onPointerMove, cancel)}
      onPointerUp={composeEventHandlers(onPointerUp, cancel)}
      onPointerCancel={composeEventHandlers(onPointerCancel, cancel)}
    />
  )
}
