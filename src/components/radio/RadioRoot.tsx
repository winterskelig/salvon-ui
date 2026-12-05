import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { visuallyHidden } from '../../utils/visually-hidden'
import { useRadioGroupContext } from '../radio-group/context'
import { RadioContext } from './context'

export type RadioRootState = {
  checked: boolean
  disabled: boolean
}

export type RadioRootProps = DivProps<'button', RadioRootState> & {
  value: string
}

export default function RadioRoot(props: RadioRootProps) {
  const { value, onClick, onKeyDown, ...rest } = useProps('Radio', props)
  const group = useRadioGroupContext()
  const checked = group.value === value
  const disabled = group.disabled || !!rest.disabled
  const state = { checked, disabled }

  return (
    <RadioContext value={state}>
      <Div
        as="button"
        themeKey="Radio"
        state={state}
        type="button"
        role="radio"
        aria-checked={checked}
        data-roving-item={checked ? 'active' : ''}
        {...rest}
        disabled={disabled}
        onClick={composeEventHandlers(onClick, () => {
          if (!checked) group.setValue(value)
        })}
        onKeyDown={composeEventHandlers(onKeyDown, (event) => {
          // APG: only Space checks a radio, Enter is left for form submission
          if (event.key === 'Enter') event.preventDefault()
        })}
      />
      {group.name && (
        <Div
          as="input"
          base={visuallyHidden}
          type="radio"
          name={group.name}
          value={value}
          checked={checked}
          disabled={disabled}
          readOnly
          tabIndex={-1}
          aria-hidden
        />
      )}
    </RadioContext>
  )
}
