import { useState } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { MenuGroupContext } from './context'

export type MenuGroupProps = DivProps<'div'>

export default function MenuGroup(props: MenuGroupProps) {
  const rest = useProps('Menu', props, 'group')
  const [labelId, setLabelId] = useState<string>()

  return (
    <MenuGroupContext value={setLabelId}>
      <Div themeKey="Menu" slot="group" role="group" aria-labelledby={labelId} {...rest} />
    </MenuGroupContext>
  )
}
