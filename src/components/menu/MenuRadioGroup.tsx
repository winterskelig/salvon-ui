import { useProps } from '../../system'
import { MenuRadioGroupContext } from './context'
import MenuGroup, { type MenuGroupProps } from './MenuGroup'

export type MenuRadioGroupProps = MenuGroupProps & {
  value?: string
  onValueChange?: (value: string) => void
}

export default function MenuRadioGroup(props: MenuRadioGroupProps) {
  const { value, onValueChange, ...rest } = useProps('Menu', props, 'radioGroup')

  return (
    <MenuRadioGroupContext value={{ value, onValueChange }}>
      <MenuGroup {...rest} />
    </MenuRadioGroupContext>
  )
}
