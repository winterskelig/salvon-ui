import type { ChangeEvent } from 'react'
import { useControllableState } from '../../hook/use-controllable-state'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { visuallyHidden } from '../../utils/visually-hidden'
import { SwitchContext } from './SwitchContext'

export type SwitchRootState = {
  checked: boolean
  disabled: boolean
  readOnly: boolean
  required: boolean
}

export type SwitchRootProps = Omit<DivProps<'button', SwitchRootState>, 'value'> & {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  readOnly?: boolean
  required?: boolean
  value?: string
}

export default function SwitchRoot(props: SwitchRootProps) {
  const {
    checked,
    defaultChecked = false,
    onCheckedChange,
    disabled = false,
    readOnly = false,
    required = false,
    name,
    value,
    onClick,
    ...rest
  } = useProps('Switch', props)
  const [on, setOn] = useControllableState({
    value: checked,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
  })
  const state = { checked: on, disabled, readOnly, required }

  return (
    <SwitchContext value={state}>
      <Div
        as="button"
        themeKey="Switch"
        state={state}
        type="button"
        role="switch"
        aria-checked={on}
        aria-readonly={readOnly || undefined}
        aria-required={required || undefined}
        disabled={disabled}
        {...rest}
        onClick={composeEventHandlers(onClick, () => {
          if (!readOnly) setOn(!on)
        })}
      />
      <Div
        as="input"
        base={visuallyHidden}
        type="checkbox"
        aria-hidden
        tabIndex={-1}
        name={name}
        value={value}
        checked={on}
        required={required}
        disabled={disabled}
        onChange={(event: ChangeEvent<HTMLInputElement>) => setOn(event.target.checked)}
      />
    </SwitchContext>
  )
}
