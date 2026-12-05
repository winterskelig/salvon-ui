import { useEffect, useId } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { useProgressContext } from './context'
import type { ProgressRootState } from './ProgressRoot'

export type ProgressLabelState = ProgressRootState

export type ProgressLabelProps = DivProps<'span', ProgressLabelState>

export default function ProgressLabel(props: ProgressLabelProps) {
  const { id: idProp, ...rest } = useProps('Progress', props, 'label')
  const { state, setLabelId } = useProgressContext()
  const autoId = useId()
  const id = idProp ?? autoId

  useEffect(() => {
    setLabelId(id)
    return () => setLabelId(undefined)
  }, [id, setLabelId])

  return <Div as="span" themeKey="Progress" slot="label" state={state} id={id} {...rest} />
}
