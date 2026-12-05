import type { ComponentType } from 'react'

export type DemoEntry = {
  id: string
  title: string
  description: string
  render: ComponentType
}

export type DemoGroup = {
  id: string
  title: string
  demos: DemoEntry[]
}
