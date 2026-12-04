import { Div, type DivProps, useProps } from '../../system'

export type MenuSeparatorProps = DivProps<'div'>

export default function MenuSeparator(props: MenuSeparatorProps) {
  const rest = useProps('Menu', props, 'separator')

  return <Div themeKey="Menu" slot="separator" role="separator" {...rest} />
}
