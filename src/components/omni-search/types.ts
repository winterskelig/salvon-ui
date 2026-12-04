import type { FC, ReactNode } from 'react'

export type OmniSearchItemType = {
  key: string
  searchName: string
  icon?: ReactNode
  label?: ReactNode
  shortcut?: string
  render?: FC
  onSelect?: () => void | boolean
}

export type OmniSearchGroupType = {
  key: string
  label: ReactNode
  items: OmniSearchItemType[]
}
