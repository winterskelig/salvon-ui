import { Div, type DivProps, useProps } from '../../system'
import { useMenuRadioGroupContext } from './context'
import { type MenuItemSelect, useMenuItem } from './use-menu-item'

export type MenuRadioItemState = {
  checked: boolean
  disabled: boolean
}

export type MenuRadioItemProps = Omit<DivProps<'div', MenuRadioItemState>, 'onSelect'> & {
  value: string
  disabled?: boolean
  onSelect?: MenuItemSelect
}

export default function MenuRadioItem(props: MenuRadioItemProps) {
  const { value, disabled = false, onSelect, onClick, onKeyDown, ...rest } = useProps('Menu', props, 'radioItem')
  const group = useMenuRadioGroupContext()
  const checked = group.value === value
  const item = useMenuItem({
    disabled,
    onClick,
    onKeyDown,
    onSelect: (event) => {
      if (!checked) group.onValueChange?.(value)
      onSelect?.(event)
    },
  })

  return (
    <Div
      themeKey="Menu"
      slot="radioItem"
      state={{ checked, disabled }}
      role="menuitemradio"
      aria-checked={checked}
      {...rest}
      {...item}
    />
  )
}
