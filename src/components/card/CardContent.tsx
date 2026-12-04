import { Div, type DivProps, useProps } from '../../system'

export type CardContentProps = DivProps<'div'>

export default function CardContent(props: CardContentProps) {
  return <Div themeKey="Card" slot="content" {...useProps('Card', props, 'content')} />
}
