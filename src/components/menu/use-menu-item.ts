import type { KeyboardEvent, MouseEvent } from 'react'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { useMenuContext } from './context'

export type MenuItemSelect = (event: MouseEvent<HTMLDivElement>) => void

export function useMenuItem({
  disabled,
  onSelect,
  onClick,
  onKeyDown,
}: {
  disabled: boolean
  onSelect?: MenuItemSelect
  onClick?: (event: MouseEvent<HTMLDivElement>) => void
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void
}) {
  const { setOpen } = useMenuContext()

  return {
    tabIndex: -1,
    'aria-disabled': disabled || undefined,
    'data-roving-item': '',
    onClick: disabled
      ? undefined
      : composeEventHandlers(onClick, (event) => {
          onSelect?.(event)
          if (!event.defaultPrevented) setOpen(false)
        }),
    onKeyDown: composeEventHandlers(onKeyDown, (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      event.currentTarget.click()
    }),
  }
}
