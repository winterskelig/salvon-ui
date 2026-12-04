import { type SyntheticEvent, useRef } from 'react'
import { useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { Chip, type ChipRootProps } from '../chip'
import { useSelectContext } from './context'
import type { SelectOption } from './SelectRoot'

export type SelectTagProps = ChipRootProps & {
  option: SelectOption
}

export default function SelectTag(props: SelectTagProps) {
  const { option, children, onClickCapture, onKeyDownCapture, ...rest } = useProps('Select', props, 'tag')
  const { disabled, remove } = useSelectContext()
  // Chip's onRemove carries no event, but onValueChange promises one - remember the event that is about to trigger it
  const trigger = useRef<SyntheticEvent>(null)
  const capture = (event: SyntheticEvent) => {
    trigger.current = event
  }

  return (
    <Chip.Root
      tabIndex={-1}
      disabled={disabled}
      onRemove={() => remove(option, trigger.current!)}
      {...rest}
      onClickCapture={composeEventHandlers(onClickCapture, capture)}
      onKeyDownCapture={composeEventHandlers(onKeyDownCapture, capture)}
    >
      {children ?? <Chip.Label>{option.label}</Chip.Label>}
    </Chip.Root>
  )
}
