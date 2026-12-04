import type { ComponentPropsWithRef, ElementType, HTMLAttributes, ReactNode, Ref } from 'react'
import { ClassNames, type Ex, resolveEx } from '../esixs'
import { dataAttrs } from '../utils/data-attrs'
import { useTheme } from './use-theme'

// props handed to callable children - spread them on the element you render instead of the default one
export type PartRenderProps = HTMLAttributes<any> & { ref?: Ref<any> }

export type PartChildren<S = {}> = ReactNode | ((props: PartRenderProps, state: S) => ReactNode)

// public props of a part rendering `Tag` by default
export type PartProps<Tag extends ElementType, S = {}> = Omit<ComponentPropsWithRef<Tag>, 'children'> & {
  ex?: Ex<S>
  children?: PartChildren<S>
}

type Props = {
  as?: ElementType
  // theme key of the component and of the part inside it
  name: string
  slot?: string
  // exposed as data-* attributes and passed to `ex` and callable children
  state?: object
  // built-in structural styles of the part
  base?: Ex<any>
  ex?: Ex<any>
  children?: PartChildren<any>
  [prop: string]: any
}

// the element every part renders through: data attributes, base -> theme -> ex styles, callable children
export default function Part({ as: Tag = 'div', name, slot = 'root', state, base, ex, children, ...props }: Props) {
  const theme = useTheme()
  const themed: Ex<any> = (theme.components as Record<string, any>)[name]?.styles?.[slot]
  const attrs = state ? { ...dataAttrs(state), ...props } : props
  const render = (p: Record<string, any>) =>
    typeof children === 'function' ? children(p, state) : <Tag {...p}>{children}</Tag>

  // unstyled part never touches emotion
  if (!base && !themed && !ex) return render(attrs)

  return (
    <ClassNames>
      {({ css, cx }) =>
        render({ ...attrs, className: cx(css(resolveEx([base, themed, ex], theme, state)), props.className) })
      }
    </ClassNames>
  )
}
