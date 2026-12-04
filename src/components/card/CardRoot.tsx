import { Div, type DivProps, useProps } from '../../system'

export type CardRootState = {
  elevation: number | undefined
  blank: boolean
}

export type CardRootProps = DivProps<'div', CardRootState> & {
  elevation?: number
  blank?: boolean
}

export default function CardRoot(props: CardRootProps) {
  const { elevation, blank = false, ...rest } = useProps('Card', props)

  return <Div themeKey="Card" state={{ elevation: blank ? 0 : elevation, blank }} {...rest} />
}
