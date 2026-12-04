import type { MouseEvent } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { useSelectContext } from './context'

export type SelectClearProps = DivProps<'button'>

export default function SelectClear(props: SelectClearProps) {
  const { onClick, ...rest } = useProps('Select', props, 'clear')
  const { clearable, disabled, selected, text, inputRef, clear } = useSelectContext()

  if (!clearable || disabled || (!selected.length && !text)) return null

  return (
    <Div
      as="button"
      themeKey="Select"
      slot="clear"
      type="button"
      tabIndex={-1}
      {...rest}
      onClick={composeEventHandlers(onClick, (event: MouseEvent<HTMLButtonElement>) => {
        clear(event)
        inputRef.current?.focus()
      })}
    />
  )
}
