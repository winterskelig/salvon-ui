import { Div, type DivProps, useProps } from '../../system'

export type CardFooterProps = DivProps<'div'>

export default function CardFooter(props: CardFooterProps) {
  return <Div themeKey="Card" slot="footer" {...useProps('Card', props, 'footer')} />
}
