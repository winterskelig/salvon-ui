import { Div, type DivProps, useProps } from '../../system'
import { type MenuItemSelect, useMenuItem } from './use-menu-item'

export type MenuItemState = {
  disabled: boolean
}

export type MenuItemProps = Omit<DivProps<'div', MenuItemState>, 'onSelect'> & {
  disabled?: boolean
  onSelect?: MenuItemSelect
}

export default function MenuItem(props: MenuItemProps) {
  const { disabled = false, onSelect, onClick, onKeyDown, ...rest } = useProps('Menu', props, 'item')
  const item = useMenuItem({ disabled, onSelect, onClick, onKeyDown })

  return <Div themeKey="Menu" slot="item" state={{ disabled }} role="menuitem" {...rest} {...item} />
}
