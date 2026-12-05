import { Div, type DivProps, useProps } from '../../system'

export type ToastDescriptionProps = DivProps<'div'>

export default function ToastDescription(props: ToastDescriptionProps) {
  return <Div themeKey="Toast" slot="description" {...useProps('Toast', props, 'description')} />
}
