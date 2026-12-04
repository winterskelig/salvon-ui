import { useId, useLayoutEffect, useRef, useState } from 'react'
import { useControllableState } from '../../hook/use-controllable-state'
import { Div, type DivProps, useProps } from '../../system'
import { TabsContext } from './context'

export type TabsRootState = {
  orientation: 'horizontal' | 'vertical'
}

export type TabsRootProps = DivProps<'div', TabsRootState> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  orientation?: 'horizontal' | 'vertical'
}

export default function TabsRoot(props: TabsRootProps) {
  const { value, defaultValue = '', onValueChange, orientation = 'horizontal', ...rest } = useProps('Tabs', props)
  const baseId = useId()
  const [current, setValue] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  })
  // With no value the first enabled tab is selected. Tabs claim `first` while rendering, so parts rendered
  // after the list see it in the very first render (SSR too); `fallback` re-renders the ones rendered before it.
  const first = useRef('')
  const [fallback, setFallback] = useState('')
  first.current = ''
  useLayoutEffect(() => setFallback(first.current))

  return (
    <TabsContext value={{ value: current || fallback, first, setValue, orientation, baseId }}>
      <Div themeKey="Tabs" state={{ orientation }} {...rest} />
    </TabsContext>
  )
}
