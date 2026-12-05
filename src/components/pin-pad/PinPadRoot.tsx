import { type ClipboardEvent, type Ref, useImperativeHandle, useRef } from 'react'
import { useControllableState } from '../../hook/use-controllable-state'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { PinPadContext } from './context'

export type PinPadRootState = {
  complete: boolean
}

export type PinPadActions = {
  onPaste: (event: ClipboardEvent<any>) => void
}

export type PinPadRootProps = Omit<DivProps<'div', PinPadRootState>, 'defaultValue'> & {
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string, cells: string[]) => void
  onComplete?: (value: string, cells: string[]) => void
  length?: number
  actionsRef?: Ref<PinPadActions>
}

export default function PinPadRoot(props: PinPadRootProps) {
  const {
    value,
    defaultValue = [],
    onValueChange,
    onComplete,
    length = 6,
    autoFocus = true,
    actionsRef,
    onPaste,
    ...rest
  } = useProps('PinPad', props)
  const inputs = useRef<(HTMLInputElement | null)[]>([])
  const [stored, setStored] = useControllableState({
    value,
    defaultValue,
    onChange: (next) => onValueChange?.(next.join(''), next),
  })
  const cells = Array.from({ length }, (_, i) => stored[i] ?? '')

  const change = (next: string[]) => {
    setStored(next)
    if (next.every(Boolean)) onComplete?.(next.join(''), next)
  }

  const select = (index: number) => {
    inputs.current[index]?.focus()
    inputs.current[index]?.select()
  }

  const handlePaste = (e: ClipboardEvent<any>) => {
    e.preventDefault()
    const chars = e.clipboardData.getData('text').toUpperCase().replace(/\s/g, '').slice(0, length).split('')
    select(Math.min(chars.length, length - 1))
    change(Array.from({ length }, (_, i) => chars[i] ?? ''))
  }

  useImperativeHandle(actionsRef, () => ({ onPaste: handlePaste }))

  return (
    <PinPadContext value={{ cells, length, autoFocus, inputs, change, select }}>
      <Div
        themeKey="PinPad"
        state={{ complete: cells.every(Boolean) }}
        role="group"
        {...rest}
        onPaste={composeEventHandlers(onPaste, handlePaste)}
      />
    </PinPadContext>
  )
}
