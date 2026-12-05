import type { ReactNode } from 'react'
import { useProps } from '../../system'
import { ModalContext, useModalRoot } from './context'

export type ModalRootProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  dismissible?: boolean
  children?: ReactNode
}

export default function ModalRoot(props: ModalRootProps) {
  const rest = useProps('Modal', props)

  return <ModalContext value={useModalRoot('Modal', rest)}>{rest.children}</ModalContext>
}
