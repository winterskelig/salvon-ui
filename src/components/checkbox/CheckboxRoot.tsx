import { type ChangeEvent, useContext } from 'react'
import { useControllableState } from '../../hook/use-controllable-state'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { visuallyHidden } from '../../utils/visually-hidden'
import { CheckboxGroupContext } from '../checkbox-group/CheckboxGroupContext'
import { CheckboxContext } from './CheckboxContext'

export type CheckboxRootState = {
  checked: boolean
  indeterminate: boolean
  disabled: boolean
  readOnly: boolean
  required: boolean
}

export type CheckboxRootProps = Omit<DivProps<'button', CheckboxRootState>, 'value'> & {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  indeterminate?: boolean
  readOnly?: boolean
  required?: boolean
  value?: string
}

export default function CheckboxRoot(props: CheckboxRootProps) {
  const {
    checked,
    defaultChecked = false,
    onCheckedChange,
    indeterminate = false,
    disabled: disabledProp = false,
    readOnly = false,
    required = false,
    name,
    value,
    onClick,
    onKeyDown,
    ...rest
  } = useProps('Checkbox', props)
  const group = useContext(CheckboxGroupContext)
  // a checkbox without `value` inside a group stays standalone (e.g. a "select all" parent)
  const member = group !== null && value !== undefined
  const [on, setOn] = useControllableState({
    value: member ? group.value.includes(value) : checked,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
  })
  const disabled = disabledProp || !!group?.disabled
  const state = { checked: on, indeterminate, disabled, readOnly, required }

  const toggle = (next: boolean) => {
    setOn(next)
    if (member) group.toggle(value)
  }

  return (
    <CheckboxContext value={state}>
      <Div
        as="button"
        themeKey="Checkbox"
        state={state}
        type="button"
        role="checkbox"
        aria-checked={indeterminate ? 'mixed' : on}
        aria-readonly={readOnly || undefined}
        aria-required={required || undefined}
        disabled={disabled}
        {...rest}
        onClick={composeEventHandlers(onClick, () => {
          if (!readOnly) toggle(!on)
        })}
        onKeyDown={composeEventHandlers(onKeyDown, (event) => {
          // APG: a checkbox toggles on Space only, a native button would also fire on Enter
          if (event.key === 'Enter') event.preventDefault()
        })}
      />
      <Div
        as="input"
        base={visuallyHidden}
        type="checkbox"
        aria-hidden
        tabIndex={-1}
        name={name ?? group?.name}
        value={value}
        checked={on}
        required={required}
        disabled={disabled}
        onChange={(event: ChangeEvent<HTMLInputElement>) => toggle(event.target.checked)}
      />
    </CheckboxContext>
  )
}
