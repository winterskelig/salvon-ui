import { useControllableState } from '../../hook/use-controllable-state'
import { useRovingFocus } from '../../hook/use-roving-focus'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { mergeRefs } from '../../utils/merge-refs'
import { ToggleGroupContext } from './context'

export type ToggleGroupState = {
  multiple: boolean
  disabled: boolean
  orientation: 'horizontal' | 'vertical'
}

export type ToggleGroupProps = DivProps<'div', ToggleGroupState> & {
  multiple?: boolean
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  orientation?: 'horizontal' | 'vertical'
  disabled?: boolean
}

export default function ToggleGroup(props: ToggleGroupProps) {
  const {
    multiple = false,
    value,
    defaultValue = [],
    onValueChange,
    orientation = 'horizontal',
    disabled = false,
    ref,
    onKeyDown,
    ...rest
  } = useProps('ToggleGroup', props)
  const [current, setValue] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  })
  const roving = useRovingFocus({ orientation })

  const setPressed = (item: string, pressed: boolean) => {
    if (multiple) setValue(pressed ? [...current, item] : current.filter((v) => v !== item))
    else setValue(pressed ? [item] : [])
  }

  return (
    <ToggleGroupContext value={{ value: current, setPressed, disabled }}>
      <Div
        themeKey="ToggleGroup"
        state={{ multiple, disabled, orientation }}
        role="group"
        {...rest}
        ref={mergeRefs<HTMLElement>(ref, roving.ref)}
        onKeyDown={composeEventHandlers(onKeyDown, roving.onKeyDown)}
      />
    </ToggleGroupContext>
  )
}
