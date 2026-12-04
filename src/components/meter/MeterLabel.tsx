import { useEffect, useId } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { useMeterContext } from './context'
import type { MeterRootState } from './MeterRoot'

export type MeterLabelState = MeterRootState

export type MeterLabelProps = DivProps<'span', MeterLabelState>

export default function MeterLabel(props: MeterLabelProps) {
  const { id: idProp, ...rest } = useProps('Meter', props, 'label')
  const { state, setLabelId } = useMeterContext()
  const autoId = useId()
  const id = idProp ?? autoId

  useEffect(() => {
    setLabelId(id)
    return () => setLabelId(undefined)
  }, [id, setLabelId])

  return <Div as="span" themeKey="Meter" slot="label" state={state} id={id} {...rest} />
}
