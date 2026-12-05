import type { Dayjs } from 'dayjs'
import type { RefObject } from 'react'
import { createStrictContext } from '../../../utils/create-strict-context'

// shared by PickerInput and RangePickerInput: Input, Clear, Trigger and Popup are the same parts in both
export type PickerInputContextValue = {
  themeKey: 'PickerInput' | 'RangePickerInput'
  open: boolean
  setOpen: (open: boolean) => void
  disabled: boolean
  hasValue: boolean
  text: string
  placeholder: string
  locale: string
  anchorRef: RefObject<HTMLDivElement | null>
  triggerRef: RefObject<HTMLButtonElement | null>
  popupId: string
  pendingSelection: RefObject<[number, number] | null>
  setDraft: (draft: string) => void
  commitDraft: (raw: string) => void
  stepSection: (caret: number, delta: 1 | -1) => void
  clear: () => void
}

export type PickerInputValueContextValue = {
  value: Dayjs | null
  onValueChange: (value: Dayjs | null) => void
  onApply: (value: Dayjs | null) => void
  onClear: () => void
}

export const [PickerInputContext, usePickerInputContext] = createStrictContext<PickerInputContextValue>('PickerInput')

export const [PickerInputValueContext, usePickerInputValueContext] =
  createStrictContext<PickerInputValueContextValue>('PickerInput')
