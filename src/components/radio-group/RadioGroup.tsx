import { useControllableState } from '../../hook/use-controllable-state'
import { useRovingFocus } from '../../hook/use-roving-focus'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { mergeRefs } from '../../utils/merge-refs'
import { RadioGroupContext } from './context'

export type RadioGroupState = {
  disabled: boolean
  orientation?: 'horizontal' | 'vertical'
}

export type RadioGroupProps = DivProps<'div', RadioGroupState> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  name?: string
  disabled?: boolean
  orientation?: 'horizontal' | 'vertical'
}

export default function RadioGroup(props: RadioGroupProps) {
  const {
    value,
    defaultValue = '',
    onValueChange,
    name,
    disabled = false,
    orientation,
    ref,
    onKeyDown,
    ...rest
  } = useProps('RadioGroup', props)
  const [current, setValue] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  })
  const roving = useRovingFocus()

  return (
    <RadioGroupContext value={{ value: current, setValue, name, disabled }}>
      <Div
        themeKey="RadioGroup"
        state={{ disabled, orientation }}
        role="radiogroup"
        aria-orientation={orientation}
        aria-disabled={disabled || undefined}
        {...rest}
        ref={mergeRefs<HTMLElement>(ref, roving.ref)}
        onKeyDown={composeEventHandlers(onKeyDown, (event) => {
          roving.onKeyDown(event)
          // arrows check the radio they land on; focus alone must not, or tabbing in would check
          if (event.defaultPrevented) (document.activeElement as HTMLElement).click()
        })}
      />
    </RadioGroupContext>
  )
}
