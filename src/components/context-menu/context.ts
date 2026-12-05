import { createStrictContext } from '../../utils/create-strict-context'

export type ContextMenuContextValue = {
  open: boolean
  openAt: (x: number, y: number) => void
}

export const [ContextMenuContext, useContextMenuContext] = createStrictContext<ContextMenuContextValue>('ContextMenu')
