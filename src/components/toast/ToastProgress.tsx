import { type CSSObject, keyframes } from '../../esixs'
import { Div, type DivProps, useProps } from '../../system'
import { type ToastType, useToastContext } from './context'

export type ToastProgressState = {
  type: ToastType | undefined
  paused: boolean
}

export type ToastProgressProps = DivProps<'div', ToastProgressState>

const shrink = keyframes({ to: { transform: 'scaleX(0)' } })

const styles: CSSObject = {
  transformOrigin: 'left',
  animation: `${shrink} linear forwards`,
  '&[data-paused]': { animationPlayState: 'paused' },
}

export default function ToastProgress(props: ToastProgressProps) {
  const { type, duration, paused } = useToastContext()
  const { style, ...rest } = useProps('Toast', props, 'progress')

  if (!duration || duration === Infinity) return null

  return (
    <Div
      themeKey="Toast"
      slot="progress"
      state={{ type, paused }}
      base={styles}
      aria-hidden
      {...rest}
      style={{ animationDuration: `${duration}ms`, ...style }}
    />
  )
}
