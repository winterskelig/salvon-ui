import { useId } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { OmniSearchGroupContext } from './context'

export type OmniSearchGroupProps = DivProps<'div'>

export default function OmniSearchGroup(props: OmniSearchGroupProps) {
  const rest = useProps('OmniSearch', props, 'group')
  const labelId = useId()

  return (
    <OmniSearchGroupContext value={labelId}>
      <Div themeKey="OmniSearch" slot="group" role="group" aria-labelledby={labelId} {...rest} />
    </OmniSearchGroupContext>
  )
}
