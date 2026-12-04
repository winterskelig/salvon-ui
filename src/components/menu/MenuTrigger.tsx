import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { mergeRefs } from '../../utils/merge-refs'
import { useMenuContext } from './context'

export type MenuTriggerState = {
  open: boolean
}

export type MenuTriggerProps = DivProps<'button', MenuTriggerState>

export default function MenuTrigger(props: MenuTriggerProps) {
  const { ref, onClick, onKeyDown, ...rest } = useProps('Menu', props, 'trigger')
  const { open, setOpen, triggerRef, focusLast, popupId } = useMenuContext()

  return (
    <Div
      as="button"
      themeKey="Menu"
      slot="trigger"
      state={{ open }}
      type="button"
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={open ? popupId : undefined}
      {...rest}
      ref={mergeRefs(ref, triggerRef)}
      onClick={composeEventHandlers(onClick, () => {
        focusLast.current = false
        setOpen(!open)
      })}
      onKeyDown={composeEventHandlers(onKeyDown, (event) => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
        event.preventDefault()
        focusLast.current = event.key === 'ArrowUp'
        setOpen(true)
      })}
    />
  )
}
