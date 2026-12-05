import { Div, type DivProps, useProps } from '../../system'
import { useOmniSearchContext } from './context'
import OmniSearchGroup from './OmniSearchGroup'
import OmniSearchGroupLabel from './OmniSearchGroupLabel'
import OmniSearchItem from './OmniSearchItem'
import type { OmniSearchGroupType } from './types'

export type OmniSearchListState = {
  groups: OmniSearchGroupType[]
  count: number
  loading: boolean
}

export type OmniSearchListProps = DivProps<'div', OmniSearchListState>

export default function OmniSearchList(props: OmniSearchListProps) {
  const { children, ...rest } = useProps('OmniSearch', props, 'list')
  const { groups, flat, loading, baseId } = useOmniSearchContext()

  return (
    <Div
      themeKey="OmniSearch"
      slot="list"
      state={{ groups, count: flat.length, loading }}
      role="listbox"
      aria-busy={loading || undefined}
      {...rest}
      id={`${baseId}-list`}
    >
      {children ??
        groups.map((group) => {
          const rows = group.items.map((item) => <OmniSearchItem key={item.key} item={item} />)
          if (group.label == null) return rows

          return (
            <OmniSearchGroup key={group.key}>
              <OmniSearchGroupLabel>{group.label}</OmniSearchGroupLabel>
              {rows}
            </OmniSearchGroup>
          )
        })}
    </Div>
  )
}
