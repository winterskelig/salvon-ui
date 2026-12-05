import { Div, type DivProps, useProps } from '../../system'

export type CardHeaderProps = DivProps<'div'>

export default function CardHeader(props: CardHeaderProps) {
  return <Div themeKey="Card" slot="header" {...useProps('Card', props, 'header')} />
}
