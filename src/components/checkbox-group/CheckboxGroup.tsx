import { useControllableState } from '../../hook/use-controllable-state'
import { Div, type DivProps, useProps } from '../../system'
import { CheckboxGroupContext } from './CheckboxGroupContext'

export type CheckboxGroupState = {
  disabled: boolean
}

export type CheckboxGroupProps = Omit<DivProps<'div', CheckboxGroupState>, 'defaultValue'> & {
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[], current: string[]) => string[] | void
  disabled?: boolean
  name?: string
}

const empty: string[] = []

export default function CheckboxGroup(props: CheckboxGroupProps) {
  const {
    value,
    defaultValue = empty,
    onValueChange,
    disabled = false,
    name,
    ...rest
  } = useProps('CheckboxGroup', props)
  const [values, setValues] = useControllableState({ value, defaultValue })

  const toggle = (item: string) => {
    const next = values.includes(item) ? values.filter((v) => v !== item) : [...values, item]
    // the handler may return a replacement value (e.g. to cap the selection); it only applies when uncontrolled
    setValues(onValueChange?.(next, values) ?? next)
  }

  return (
    <CheckboxGroupContext value={{ value: values, toggle, disabled, name }}>
      <Div themeKey="CheckboxGroup" state={{ disabled }} role="group" aria-disabled={disabled || undefined} {...rest} />
    </CheckboxGroupContext>
  )
}
