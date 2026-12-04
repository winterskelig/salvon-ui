import { useRovingFocus } from '../../hook/use-roving-focus'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { mergeRefs } from '../../utils/merge-refs'
import { useTabsContext } from './context'

export type TabsListState = {
  orientation: 'horizontal' | 'vertical'
}

export type TabsListProps = DivProps<'div', TabsListState>

export default function TabsList(props: TabsListProps) {
  const { ref, onKeyDown, ...rest } = useProps('Tabs', props, 'list')
  const { orientation } = useTabsContext()
  const roving = useRovingFocus({ orientation })

  return (
    <Div
      themeKey="Tabs"
      slot="list"
      state={{ orientation }}
      role="tablist"
      aria-orientation={orientation}
      {...rest}
      ref={mergeRefs<HTMLElement>(ref, roving.ref)}
      onKeyDown={composeEventHandlers(onKeyDown, roving.onKeyDown)}
    />
  )
}
