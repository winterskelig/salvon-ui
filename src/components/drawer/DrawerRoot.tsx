import { useProps } from '../../system'
import { ModalContext, useModalRoot } from '../modal/context'
import type { ModalRootProps } from '../modal'

export type DrawerRootProps = ModalRootProps

export default function DrawerRoot(props: DrawerRootProps) {
  const rest = useProps('Drawer', props)

  return <ModalContext value={useModalRoot('Drawer', rest)}>{rest.children}</ModalContext>
}
