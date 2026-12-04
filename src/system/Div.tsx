import type { ComponentPropsWithRef, ElementType, HTMLAttributes, ReactNode, Ref } from 'react'
import { ClassNames, type Ex, resolveEx } from '../esixs'
import { dataAttrs } from '../utils/data-attrs'
import { useTheme } from './use-theme'

export type DivRenderProps = HTMLAttributes<any> & { ref?: Ref<any> }

export type CallableNode<S = {}> = ReactNode | ((props: DivRenderProps, state: S) => ReactNode)

export type DivProps<Tag extends ElementType = 'div', S = {}> = Omit<ComponentPropsWithRef<Tag>, 'children'> & {
  ex?: Ex<S>
  children?: CallableNode<S>
}

type Props = {
  as?: ElementType
  name?: string
  slot?: string
  state?: object
  base?: Ex<any>
  ex?: Ex<any>
  children?: CallableNode<any>
  [prop: string]: any
}

export default function Div({ as: Tag = 'div', name, slot = 'root', state, base, ex, children, ...props }: Props) {
  const theme = useTheme()
  const themed: Ex<any> = name && (theme.components as Record<string, any>)[name]?.styles?.[slot]
  const attrs = state ? { ...dataAttrs(state), ...props } : props
  const render = (p: Record<string, any>) =>
    typeof children === 'function' ? children(p, state) : <Tag {...p}>{children}</Tag>

  if (!base && !themed && !ex) return render(attrs)

  return (
    <ClassNames>
      {({ css, cx }) =>
        render({ ...attrs, className: cx(css(resolveEx([base, themed, ex], theme, state)), props.className) })
      }
    </ClassNames>
  )
}
