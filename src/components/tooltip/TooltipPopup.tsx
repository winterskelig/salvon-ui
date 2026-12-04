import { type Placement, type Side, usePlacement } from '../../hook/use-placement'
import { usePresence } from '../../hook/use-presence'
import { Div, type DivProps, Portal, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { mergeRefs } from '../../utils/merge-refs'
import { useTooltipContext } from './context'

export type TooltipPopupState = {
  open: boolean
  closed: boolean
  side: Side
}

export type TooltipPopupProps = DivProps<'div', TooltipPopupState> & {
  placement?: Placement
  offset?: number
  container?: Element | null
}

export default function TooltipPopup(props: TooltipPopupProps) {
  const {
    placement = 'top',
    offset,
    container,
    ref,
    style,
    onPointerEnter,
    onPointerLeave,
    ...rest
  } = useProps('Tooltip', props, 'popup')
  const { open, show, hide, triggerRef, popupId } = useTooltipContext()
  const presence = usePresence(open)
  const position = usePlacement({ anchor: triggerRef, placement, offset })

  if (!presence.mounted) return null

  return (
    <Portal container={container}>
      <Div
        themeKey="Tooltip"
        slot="popup"
        state={{ open, closed: !open, side: position.side }}
        role="tooltip"
        {...rest}
        id={popupId}
        ref={mergeRefs(ref, presence.ref, position.popupRef)}
        style={{ ...position.styles, ...style }}
        onPointerEnter={composeEventHandlers(onPointerEnter, () => {
          if (open) show()
        })}
        onPointerLeave={composeEventHandlers(onPointerLeave, () => hide())}
      />
    </Portal>
  )
}
