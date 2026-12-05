import { Div, type DivProps, useProps } from '../../system'

export type ChipLabelProps = DivProps<'span'>

export default function ChipLabel(props: ChipLabelProps) {
  return <Div as="span" themeKey="Chip" slot="label" {...useProps('Chip', props, 'label')} />
}
