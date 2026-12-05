import type { MouseEvent } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { mergeRefs } from '../../utils/merge-refs'
import { useSelectContext } from './context'

export type SelectControlState = {
  open: boolean
  focused: boolean
  disabled: boolean
  error: boolean
  loading: boolean
}

export type SelectControlProps = DivProps<'div', SelectControlState>

export default function SelectControl(props: SelectControlProps) {
  const { ref, onMouseDown, ...rest } = useProps('Select', props, 'control')
  const { open, focused, disabled, error, loading, controlRef, inputRef, show } = useSelectContext()

  return (
    <Div
      themeKey="Select"
      slot="control"
      state={{ open, focused, disabled, error, loading }}
      {...rest}
      ref={mergeRefs(ref, controlRef)}
      onMouseDown={composeEventHandlers(onMouseDown, (event: MouseEvent<HTMLDivElement>) => {
        // pressing tags, buttons or padding must not take focus out of the input
        if (event.target !== inputRef.current) event.preventDefault()
        // opens on press, not on click: a click on the <label> is forwarded to the input and must only focus it
        if (disabled || event.button !== 0 || (event.target as Element).closest('button')) return
        inputRef.current?.focus()
        show()
      })}
    />
  )
}
