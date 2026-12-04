import type { MouseEvent } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { useChipContext } from './context'

export type ChipRemoveState = {
  disabled: boolean
}

export type ChipRemoveProps = DivProps<'button', ChipRemoveState>

export default function ChipRemove(props: ChipRemoveProps) {
  const { onClick, ...rest } = useProps('Chip', props, 'remove')
  const chip = useChipContext()
  const disabled = chip.disabled || !!rest.disabled

  return (
    <Div
      as="button"
      themeKey="Chip"
      slot="remove"
      state={{ disabled }}
      type="button"
      // the chip itself is the tab stop, Backspace/Delete removes it
      tabIndex={-1}
      {...rest}
      disabled={disabled}
      onClick={composeEventHandlers(onClick, (event: MouseEvent<HTMLButtonElement>) => {
        // keeps a clickable chip from also firing its own onClick
        event.stopPropagation()
        chip.onRemove?.()
      })}
    />
  )
}
