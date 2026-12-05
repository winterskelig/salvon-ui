import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

export type PortalProps = {
  container?: Element | null
  children?: ReactNode
}

export default function Portal({ container, children }: PortalProps) {
  if (typeof document === 'undefined') return null
  return createPortal(children, container ?? document.body)
}
