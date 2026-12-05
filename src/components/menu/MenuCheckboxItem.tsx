import { Div, type DivProps, useProps } from '../../system'
import { type MenuItemSelect, useMenuItem } from './use-menu-item'

export type MenuCheckboxItemState = {
  checked: boolean
  disabled: boolean
}

export type MenuCheckboxItemProps = Omit<DivProps<'div', MenuCheckboxItemState>, 'onSelect'> & {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  onSelect?: MenuItemSelect
}

export default function MenuCheckboxItem(props: MenuCheckboxItemProps) {
  const {
    checked = false,
    onCheckedChange,
    disabled = false,
    onSelect,
    onClick,
    onKeyDown,
    ...rest
  } = useProps('Menu', props, 'checkboxItem')
  const item = useMenuItem({
    disabled,
    onClick,
    onKeyDown,
    onSelect: (event) => {
      onCheckedChange?.(!checked)
      onSelect?.(event)
    },
  })

  return (
    <Div
      themeKey="Menu"
      slot="checkboxItem"
      state={{ checked, disabled }}
      role="menuitemcheckbox"
      aria-checked={checked}
      {...rest}
      {...item}
    />
  )
}
