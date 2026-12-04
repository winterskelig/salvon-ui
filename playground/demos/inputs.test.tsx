import { ThemeProvider } from '@salvon/ui'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { theme } from '../theme'
import { demos } from './inputs'

function show(id: string) {
  const Demo = demos.find((demo) => demo.id === id)!.render
  render(
    <ThemeProvider theme={theme}>
      <Demo />
    </ThemeProvider>,
  )
}

test('covers the whole group', () => {
  expect(demos.map((demo) => demo.id)).toEqual(['button', 'toggle', 'toggle-group', 'input', 'input-number', 'pin-pad'])
})

test('button: save goes into loading and renders a link through callable children', async () => {
  show('button')
  const save = screen.getByRole('button', { name: 'Save' })

  await userEvent.click(save)
  expect(save.hasAttribute('data-loading')).toBe(true)
  expect(save.textContent).toBe('Saving')
  expect(screen.getByRole('link', { name: 'Rendered as a link' }).getAttribute('href')).toBe('#button')
})

test('toggle: controlled toggle reports its state, callable children read it', async () => {
  show('toggle')

  await userEvent.click(screen.getByRole('button', { name: 'Pin to top' }))
  expect(screen.getByText('pressed: true')).toBeTruthy()

  const mute = screen.getByRole('button', { name: 'Mute' })
  await userEvent.click(mute)
  expect(mute.textContent).toBe('Muted')
})

test('toggle-group: single replaces, multiple adds', async () => {
  show('toggle-group')

  await userEvent.click(screen.getByRole('button', { name: 'Center' }))
  expect(screen.getByText('single: ["center"]')).toBeTruthy()

  await userEvent.click(screen.getByRole('button', { name: 'Italic' }))
  expect(screen.getByText('multiple: ["bold","italic"]')).toBeTruthy()
})

test('input: email is validated while typing', async () => {
  show('input')
  const email = screen.getByPlaceholderText('ada@example.com')

  await userEvent.type(email, 'ada')
  expect(email.getAttribute('aria-invalid')).toBe('true')
  expect(screen.getByText('invalid: true')).toBeTruthy()

  await userEvent.type(email, '@example.com')
  expect(email.hasAttribute('aria-invalid')).toBe(false)
})

test('input-number: steps and stops at max', async () => {
  show('input-number')
  const increase = screen.getAllByRole('button', { name: 'Increase' })[0] as HTMLButtonElement

  await userEvent.click(increase)
  expect(screen.getByText('quantity: 2')).toBeTruthy()

  const quantity = screen.getAllByRole('spinbutton')[0]
  await userEvent.clear(quantity)
  await userEvent.type(quantity, '99{Enter}')
  expect(screen.getByText('quantity: 10')).toBeTruthy()
  expect(increase.disabled).toBe(true)
})

test('pin-pad: verifies the code and does not steal focus on mount', async () => {
  show('pin-pad')
  expect(document.activeElement).toBe(document.body)

  const first = screen.getAllByRole('textbox')[0]
  await userEvent.click(first)
  await userEvent.keyboard('1235')
  expect(screen.getByRole('status').textContent).toBe('Wrong code')
  expect(first.getAttribute('aria-invalid')).toBe('true')

  await userEvent.keyboard('4')
  expect(screen.getByRole('status').textContent).toBe('Verified')
  expect(screen.getByText('code: "1234"')).toBeTruthy()
})
