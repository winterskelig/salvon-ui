import { type CSSProperties, type MouseEvent, useLayoutEffect, useState } from 'react'
import type { CSSObject } from '../../esixs'
import { useDismiss } from '../../hook/use-dismiss'
import { type Placement, type Side, usePlacement } from '../../hook/use-placement'
import { usePresence } from '../../hook/use-presence'
import { Div, type DivProps, useProps } from '../../system'
import Portal from '../../system/Portal'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { mergeRefs } from '../../utils/merge-refs'
import { useSelectContext } from './context'

export type SelectPopupState = {
  open: boolean
  closed: boolean
  side: Side
}

export type SelectPopupProps = DivProps<'div', SelectPopupState> & {
  placement?: Placement
  offset?: number
}

const base: CSSObject = { minWidth: 'var(--sv-select-control-width)' }

export default function SelectPopup(props: SelectPopupProps) {
  const {
    placement = 'bottom-start',
    offset,
    ref,
    style,
    onMouseDown,
    ...rest
  } = useProps('Select', props, 'popup')
  const { open, loading, freeSolo, filtered, controlRef, hide } = useSelectContext()
  // freeSolo has no "no options" message, so there would be nothing to show
  const visible = open && (loading || filtered.length > 0 || !freeSolo)
  const presence = usePresence<HTMLDivElement>(visible)
  const position = usePlacement({ anchor: controlRef, placement, offset })
  const [width, setWidth] = useState<number>()

  useDismiss({ enabled: open, inside: [controlRef, presence.ref], onDismiss: hide })

  useLayoutEffect(() => {
    if (presence.mounted) setWidth(controlRef.current?.offsetWidth)
  }, [presence.mounted, controlRef])

  if (!presence.mounted) return null

  return (
    <Portal>
      <Div
        themeKey="Select"
        slot="popup"
        state={{ open: visible, closed: !visible, side: position.side }}
        base={base}
        {...rest}
        ref={mergeRefs(ref, presence.ref, position.popupRef)}
        style={{ '--sv-select-control-width': width && `${width}px`, ...position.styles, ...style } as CSSProperties}
        // a press inside the popup must not blur the input
        onMouseDown={composeEventHandlers(onMouseDown, (event: MouseEvent<HTMLDivElement>) => event.preventDefault())}
      />
    </Portal>
  )
}
