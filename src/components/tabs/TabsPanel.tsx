import { Div, type DivProps, useProps } from '../../system'
import { useTabsContext } from './context'

export type TabsPanelState = {
  selected: boolean
  orientation: 'horizontal' | 'vertical'
}

export type TabsPanelProps = DivProps<'div', TabsPanelState> & {
  value: string
  keepMounted?: boolean
}

export default function TabsPanel(props: TabsPanelProps) {
  const { value, keepMounted = false, ...rest } = useProps('Tabs', props, 'panel')
  const { value: current, first, orientation, baseId } = useTabsContext()
  const selected = (current || first.current) === value

  if (!selected && !keepMounted) return null

  return (
    <Div
      themeKey="Tabs"
      slot="panel"
      state={{ selected, orientation }}
      role="tabpanel"
      id={`${baseId}-panel-${value}`}
      aria-labelledby={`${baseId}-tab-${value}`}
      tabIndex={0}
      hidden={!selected}
      {...rest}
    />
  )
}
