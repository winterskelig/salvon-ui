import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeProvider, createTheme } from '../../system'
import { Toggle } from '.'

test('toggles aria-pressed on click and keyboard', async () => {
  render(<Toggle>Bold</Toggle>)
  const btn = screen.getByRole('button', { name: 'Bold' })

  await userEvent.click(btn)
  expect(btn.getAttribute('aria-pressed')).toBe('true')
  expect(btn.hasAttribute('data-pressed')).toBe(true)

  await userEvent.keyboard('{Enter}')
  expect(btn.getAttribute('aria-pressed')).toBe('false')
  expect(btn.hasAttribute('data-pressed')).toBe(false)
})

test('callable children replace the rendered element', async () => {
  render(<Toggle>{(props, state) => <a {...props}>{state.pressed ? 'on' : 'off'}</a>}</Toggle>)

  await userEvent.click(screen.getByText('off'))
  expect(screen.getByText('on').tagName).toBe('A')
})

test('theme supplies default props and styles, ex wins over theme', () => {
  const theme = createTheme({
    tokens: { color: { accent: '#4f46e5' } },
    components: {
      Toggle: {
        defaultProps: { defaultPressed: true },
        styles: { root: (t) => ({ color: t.vars.color.accent, padding: 4 }) },
      },
    },
  })
  render(
    <ThemeProvider theme={theme}>
      <Toggle ex={{ padding: 8 }}>Bold</Toggle>
    </ThemeProvider>,
  )
  const btn = screen.getByRole('button', { name: 'Bold' })

  expect(btn.getAttribute('aria-pressed')).toBe('true')
  expect(getComputedStyle(btn).padding).toBe('8px')
  expect(document.head.textContent).toContain('color:var(--sv-color-accent)')
  expect(document.head.textContent).toContain('--sv-color-accent:#4f46e5')
})

test('value prop does not change standalone behaviour', async () => {
  render(<Toggle value="bold">Bold</Toggle>)
  const btn = screen.getByRole('button', { name: 'Bold' })

  await userEvent.click(btn)
  expect(btn.getAttribute('aria-pressed')).toBe('true')
  expect(btn.hasAttribute('data-roving-item')).toBe(false)
  expect(btn.hasAttribute('tabindex')).toBe(false)
})
