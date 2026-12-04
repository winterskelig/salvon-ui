import type { RefObject } from 'react'
import { createStrictContext } from '../../utils/create-strict-context'

export type TabsContextValue = {
  value: string
  first: RefObject<string>
  setValue: (value: string) => void
  orientation: 'horizontal' | 'vertical'
  baseId: string
}

export const [TabsContext, useTabsContext] = createStrictContext<TabsContextValue>('Tabs')
