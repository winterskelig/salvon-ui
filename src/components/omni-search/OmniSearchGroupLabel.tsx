import { useContext } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { OmniSearchGroupContext } from './context'

export type OmniSearchGroupLabelProps = DivProps<'div'>

export default function OmniSearchGroupLabel(props: OmniSearchGroupLabelProps) {
  const rest = useProps('OmniSearch', props, 'groupLabel')
  const labelId = useContext(OmniSearchGroupContext)

  return <Div themeKey="OmniSearch" slot="groupLabel" role="presentation" id={labelId} {...rest} />
}
