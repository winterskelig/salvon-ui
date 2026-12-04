import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { useTabsContext } from './context'

export type TabsTabState = {
  selected: boolean
  disabled: boolean
  orientation: 'horizontal' | 'vertical'
}

export type TabsTabProps = DivProps<'button', TabsTabState> & {
  value: string
}

export default function TabsTab(props: TabsTabProps) {
  const { value, onClick, onFocus, ...rest } = useProps('Tabs', props, 'tab')
  const { value: current, first, setValue, orientation, baseId } = useTabsContext()
  if (!first.current && !rest.disabled) first.current = value
  const selected = (current || first.current) === value
  const select = () => {
    if (!selected) setValue(value)
  }

  return (
    <Div
      as="button"
      themeKey="Tabs"
      slot="tab"
      state={{ selected, disabled: !!rest.disabled, orientation }}
      type="button"
      role="tab"
      id={`${baseId}-tab-${value}`}
      aria-selected={selected}
      aria-controls={`${baseId}-panel-${value}`}
      data-roving-item={selected ? 'active' : ''}
      {...rest}
      onClick={composeEventHandlers(onClick, select)}
      onFocus={composeEventHandlers(onFocus, select)}
    />
  )
}
