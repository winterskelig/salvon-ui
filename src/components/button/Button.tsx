import { Div, type DivProps, useProps } from '../../system'

export type ButtonState = {
  loading: boolean
  disabled: boolean
}

export type ButtonProps = DivProps<'button', ButtonState> & {
  loading?: boolean
}

export default function Button(props: ButtonProps) {
  const { loading = false, onClick, ...rest } = useProps('Button', props)

  return (
    <Div
      as="button"
      themeKey="Button"
      state={{ loading, disabled: !!rest.disabled }}
      type="button"
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      {...rest}
      // not native `disabled` while loading: the button would drop focus
      onClick={loading ? (event: { preventDefault: () => void }) => event.preventDefault() : onClick}
    />
  )
}
