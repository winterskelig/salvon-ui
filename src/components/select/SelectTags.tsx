import { Fragment, type ReactNode, useLayoutEffect } from 'react'
import { useProps } from '../../system'
import { useSelectContext } from './context'
import type { SelectOption } from './SelectRoot'

export type SelectTagsProps<T extends string | number = string | number> = {
  limit?: number
  more?: (count: number) => ReactNode
  children: (option: SelectOption<T>, index: number) => ReactNode
}

export default function SelectTags<T extends string | number = string | number>(props: SelectTagsProps<T>) {
  const { limit, more = (count: number) => `+${count}`, children } = useProps('Select', props, 'tags')
  const { selected, focused, setTagged } = useSelectContext()
  const shown: SelectOption<T>[] = limit && !focused ? selected.slice(0, limit) : selected

  // tells Root the value is rendered here, so in single mode the input stops showing the selected label
  useLayoutEffect(() => {
    setTagged(true)
    return () => setTagged(false)
  }, [setTagged])

  return (
    <>
      {shown.map((option, index) => (
        <Fragment key={option.value}>{children(option, index)}</Fragment>
      ))}
      {shown.length < selected.length && more(selected.length - shown.length)}
    </>
  )
}
