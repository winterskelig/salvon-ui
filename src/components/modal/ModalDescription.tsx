import { useEffect, useId } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { useModalContext } from './context'

export type ModalDescriptionProps = DivProps<'p'>

export default function ModalDescription(props: ModalDescriptionProps) {
  const { themeKey, setDescriptionId } = useModalContext()
  const fallbackId = useId()
  const { id = fallbackId, ...rest } = useProps(themeKey, props, 'description')

  useEffect(() => {
    setDescriptionId(id)
    return () => setDescriptionId(undefined)
  }, [id, setDescriptionId])

  return <Div as="p" themeKey={themeKey} slot="description" {...rest} id={id} />
}
