import { useEffect, useId } from 'react'
import { Div, type DivProps, useProps } from '../../system'
import { useModalContext } from './context'

export type ModalTitleProps = DivProps<'h2'>

export default function ModalTitle(props: ModalTitleProps) {
  const { themeKey, setTitleId } = useModalContext()
  const fallbackId = useId()
  const { id = fallbackId, ...rest } = useProps(themeKey, props, 'title')

  useEffect(() => {
    setTitleId(id)
    return () => setTitleId(undefined)
  }, [id, setTitleId])

  return <Div as="h2" themeKey={themeKey} slot="title" {...rest} id={id} />
}
