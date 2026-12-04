import { useContext, useEffect, useId } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { MenuGroupContext } from './context'

export type MenuGroupLabelProps = DivProps<'div'>

export default function MenuGroupLabel(props: MenuGroupLabelProps) {
  const rest = useProps('Menu', props, 'groupLabel')
  const setLabelId = useContext(MenuGroupContext)
  const generatedId = useId()
  const id = rest.id ?? generatedId

  useEffect(() => {
    setLabelId?.(id)
    return () => setLabelId?.(undefined)
  }, [id, setLabelId])

  return <Div themeKey="Menu" slot="groupLabel" {...rest} id={id} />
}
