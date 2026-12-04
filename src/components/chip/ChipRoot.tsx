import type { KeyboardEvent } from 'react'
import type { CSSObject } from '../../esixs'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { ChipContext } from './context'

export type ChipRootState = {
  clickable: boolean
  removable: boolean
  disabled: boolean
}

export type ChipRootProps = DivProps<'div', ChipRootState> & {
  disabled?: boolean
  onRemove?: () => void
}

const base: CSSObject = { display: 'inline-flex', alignItems: 'center' }

export default function ChipRoot(props: ChipRootProps) {
  const { disabled = false, onRemove, onClick, onKeyDown, ...rest } = useProps('Chip', props)
  const clickable = !!onClick
  const removable = !!onRemove
  const interactive = (clickable || removable) && !disabled

  return (
    <ChipContext value={{ disabled, onRemove }}>
      <Div
        themeKey="Chip"
        state={{ clickable, removable, disabled }}
        base={base}
        role={clickable ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        aria-disabled={disabled || undefined}
        {...rest}
        onClick={disabled ? undefined : onClick}
        onKeyDown={composeEventHandlers(onKeyDown, (event: KeyboardEvent<HTMLDivElement>) => {
          if (!interactive || event.target !== event.currentTarget) return

          if (onRemove && (event.key === 'Backspace' || event.key === 'Delete')) {
            event.preventDefault()
            onRemove()
          } else if (clickable && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault()
            event.currentTarget.click()
          }
        })}
      />
    </ChipContext>
  )
}
