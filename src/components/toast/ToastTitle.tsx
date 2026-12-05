import { Div, type DivProps, useProps } from '../../system'

export type ToastTitleProps = DivProps<'div'>

export default function ToastTitle(props: ToastTitleProps) {
  return <Div themeKey="Toast" slot="title" {...useProps('Toast', props, 'title')} />
}
