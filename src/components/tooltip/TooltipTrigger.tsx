import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { mergeRefs } from '../../utils/merge-refs'
import { useTooltipContext } from './context'

export type TooltipTriggerState = {
  open: boolean
}

export type TooltipTriggerProps = DivProps<'button', TooltipTriggerState>

export default function TooltipTrigger(props: TooltipTriggerProps) {
  const { ref, onPointerEnter, onPointerLeave, onPointerDown, onFocus, onBlur, ...rest } = useProps(
    'Tooltip',
    props,
    'trigger',
  )
  const { open, show, hide, triggerRef, popupId } = useTooltipContext()

  return (
    <Div
      as="button"
      themeKey="Tooltip"
      slot="trigger"
      state={{ open }}
      type="button"
      aria-describedby={open ? popupId : undefined}
      {...rest}
      ref={mergeRefs(ref, triggerRef)}
      onPointerEnter={composeEventHandlers(onPointerEnter, (event) => {
        if (event.pointerType !== 'touch') show()
      })}
      onPointerLeave={composeEventHandlers(onPointerLeave, () => hide())}
      onPointerDown={composeEventHandlers(onPointerDown, () => hide(true))}
      onFocus={composeEventHandlers(onFocus, (event) => {
        // focus from a pointer press must not open the tooltip, only keyboard focus does
        if (event.currentTarget.matches(':focus-visible')) show(true)
      })}
      onBlur={composeEventHandlers(onBlur, () => hide(true))}
    />
  )
}
