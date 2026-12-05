import { useContext } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { ToasterContext, type ToastType, useToastContext } from './context'

export type ToastIconState = {
  type: ToastType | undefined
}

export type ToastIconProps = DivProps<'span', ToastIconState>

export default function ToastIcon(props: ToastIconProps) {
  const { type } = useToastContext()
  const { icons } = useContext(ToasterContext)
  const { children = type && icons[type], ...rest } = useProps('Toast', props, 'icon')

  if (children == null || children === false) return null

  return (
    <Div as="span" themeKey="Toast" slot="icon" state={{ type }} aria-hidden {...rest}>
      {children}
    </Div>
  )
}
