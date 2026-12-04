import type { ReferenceType } from '@floating-ui/react-dom'
import { type RefObject, createContext } from 'react'
import { createStrictContext } from '../../utils/create-strict-context'

export type MenuContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
  triggerRef: RefObject<HTMLElement | null>
  anchorRef: RefObject<ReferenceType | null>
  focusLast: RefObject<boolean>
  popupId: string
}

export const [MenuContext, useMenuContext] = createStrictContext<MenuContextValue>('Menu')

export const MenuGroupContext = createContext<((labelId: string | undefined) => void) | null>(null)

export type MenuRadioGroupContextValue = {
  value?: string
  onValueChange?: (value: string) => void
}

export const [MenuRadioGroupContext, useMenuRadioGroupContext] =
  createStrictContext<MenuRadioGroupContextValue>('Menu.RadioGroup')
