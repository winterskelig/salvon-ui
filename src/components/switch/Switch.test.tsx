import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Switch } from '.'

test('toggles aria-checked on click and keyboard, thumb mirrors state', async () => {
  const onCheckedChange = vi.fn()
  render(
    <Switch.Root aria-label="Wifi" onCheckedChange={onCheckedChange}>
      <Switch.Thumb data-testid="thumb" />
    </Switch.Root>,
  )
  const root = screen.getByRole('switch', { name: 'Wifi' })

  await userEvent.click(root)
  expect(root.getAttribute('aria-checked')).toBe('true')
  expect(root.hasAttribute('data-checked')).toBe(true)
  expect(screen.getByTestId('thumb').hasAttribute('data-checked')).toBe(true)
  expect(onCheckedChange).toHaveBeenLastCalledWith(true)

  await userEvent.keyboard(' ')
  expect(root.getAttribute('aria-checked')).toBe('false')
  expect(screen.getByTestId('thumb').hasAttribute('data-checked')).toBe(false)
})

test('controlled value only changes through the consumer', async () => {
  const onCheckedChange = vi.fn()
  render(<Switch.Root aria-label="Wifi" checked={false} onCheckedChange={onCheckedChange} />)
  const root = screen.getByRole('switch')

  await userEvent.click(root)
  expect(onCheckedChange).toHaveBeenCalledWith(true)
  expect(root.getAttribute('aria-checked')).toBe('false')
})

test('disabled and readOnly do not toggle', async () => {
  render(
    <>
      <Switch.Root aria-label="Off" disabled />
      <Switch.Root aria-label="Locked" readOnly defaultChecked />
    </>,
  )
  const off = screen.getByRole('switch', { name: 'Off' })
  const locked = screen.getByRole('switch', { name: 'Locked' })

  await userEvent.click(off)
  await userEvent.click(locked)
  expect(off.getAttribute('aria-checked')).toBe('false')
  expect(off.hasAttribute('data-disabled')).toBe(true)
  expect(locked.getAttribute('aria-checked')).toBe('true')
  expect(locked.getAttribute('aria-readonly')).toBe('true')
})

test('works with a label and submits through the hidden input', async () => {
  render(
    <form data-testid="form">
      <label>
        Wifi
        <Switch.Root name="wifi" value="yes" required />
      </label>
    </form>,
  )
  const form = screen.getByTestId<HTMLFormElement>('form')
  const root = screen.getByRole('switch', { name: 'Wifi' })

  expect(new FormData(form).get('wifi')).toBe(null)
  expect(form.checkValidity()).toBe(false)

  await userEvent.click(screen.getByText('Wifi'))
  expect(root.getAttribute('aria-checked')).toBe('true')
  expect(new FormData(form).get('wifi')).toBe('yes')
  expect(form.checkValidity()).toBe(true)
})

test('thumb throws outside root', () => {
  const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
  expect(() => render(<Switch.Thumb />)).toThrow('Switch parts must be rendered inside <Switch.Root>')
  spy.mockRestore()
})
