import { useEffect, useRef, useSyncExternalStore } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { composeEventHandlers } from '../../utils/compose-event-handlers'
import { mergeRefs } from '../../utils/merge-refs'
import { scrollIntoList } from '../../utils/scroll-into-list'
import { useOmniSearchContext } from './context'
import OmniSearchShortcut from './OmniSearchShortcut'
import type { OmniSearchItemType } from './types'

export type OmniSearchItemState = {
  highlighted: boolean
}

export type OmniSearchItemProps = DivProps<'div', OmniSearchItemState> & {
  item: OmniSearchItemType
}

export default function OmniSearchItem(props: OmniSearchItemProps) {
  const { item, ref, onClick, onMouseMove, children, ...rest } = useProps('OmniSearch', props, 'item')
  const { active, indexes, baseId, setOpen } = useOmniSearchContext()
  const index = indexes.get(item.key)
  const isHighlighted = () => active.get() === index
  const highlighted = useSyncExternalStore(active.subscribe, isHighlighted, isHighlighted)
  const itemRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (highlighted && itemRef.current) scrollIntoList(itemRef.current)
  }, [highlighted])

  return (
    <Div
      themeKey="OmniSearch"
      slot="item"
      state={{ highlighted }}
      role="option"
      aria-selected={highlighted}
      {...rest}
      id={`${baseId}-${item.key}`}
      ref={mergeRefs(ref, itemRef)}
      onClick={composeEventHandlers(onClick, () => {
        if (item.onSelect?.() !== false) setOpen(false)
      })}
      // mousemove, not mouseenter: rows scrolling under a resting cursor must not steal the highlight
      onMouseMove={composeEventHandlers(onMouseMove, () => {
        if (index !== undefined) active.set(index)
      })}
    >
      {children ??
        (item.render ? (
          <item.render />
        ) : (
          <>
            {item.icon}
            <span>{item.label ?? item.searchName}</span>
            {item.shortcut && <OmniSearchShortcut keys={item.shortcut} />}
          </>
        ))}
    </Div>
  )
}
