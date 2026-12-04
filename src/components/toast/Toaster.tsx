import { useMemo } from 'react'
import { Toaster as Sonner, type ToasterProps as SonnerProps } from 'sonner'
import { useProps } from '../../system'
import { ToasterContext, type ToasterIcons } from './context'

export type ToasterProps = Omit<SonnerProps, 'icons'> & {
  icons?: ToasterIcons
}

const noIcons: ToasterIcons = {}

export default function Toaster(props: ToasterProps) {
  const { position = 'top-right', duration = 5000, icons = noIcons, ...rest } = useProps('Toast', props, 'toaster')
  const context = useMemo(() => ({ duration, icons }), [duration, icons])

  // sonner renders toast jsx inside its Toaster, so the context has to wrap it
  return (
    <ToasterContext value={context}>
      <Sonner position={position} {...rest} />
    </ToasterContext>
  )
}
