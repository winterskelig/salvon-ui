import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Checkbox } from '.'

test('toggles on click and Space, not on Enter', async () => {
  const onCheckedChange = vi.fn()
  render(
    <Checkbox.Root aria-label="Terms" onCheckedChange={onCheckedChange}>
      <Checkbox.Indicator data-testid="indicator" />
    </Checkbox.Root>,
  )
  const root = screen.getByRole('checkbox', { name: 'Terms' })
  expect(screen.queryByTestId('indicator')).toBe(null)

  await userEvent.click(root)
  expect(root.getAttribute('aria-checked')).toBe('true')
  expect(root.hasAttribute('data-checked')).toBe(true)
  expect(screen.getByTestId('indicator').hasAttribute('data-checked')).toBe(true)
  expect(onCheckedChange).toHaveBeenLastCalledWith(true)

  await userEvent.keyboard('{Enter}')
  expect(root.getAttribute('aria-checked')).toBe('true')

  await userEvent.keyboard(' ')
  expect(root.getAttribute('aria-checked')).toBe('false')
  expect(screen.queryByTestId('indicator')).toBe(null)
})

test('indeterminate is aria-checked="mixed" and shows the indicator', async () => {
  const onCheckedChange = vi.fn()
  render(
    <Checkbox.Root aria-label="All" indeterminate onCheckedChange={onCheckedChange}>
      <Checkbox.Indicator data-testid="indicator" />
    </Checkbox.Root>,
  )
  const root = screen.getByRole('checkbox')

  expect(root.getAttribute('aria-checked')).toBe('mixed')
  expect(root.hasAttribute('data-indeterminate')).toBe(true)
  expect(screen.getByTestId('indicator').hasAttribute('data-indeterminate')).toBe(true)

  await userEvent.click(root)
  expect(onCheckedChange).toHaveBeenCalledWith(true)
})

test('controlled value only changes through the consumer', async () => {
  const onCheckedChange = vi.fn()
  render(<Checkbox.Root aria-label="Terms" checked onCheckedChange={onCheckedChange} />)
  const root = screen.getByRole('checkbox')

  await userEvent.click(root)
  expect(onCheckedChange).toHaveBeenCalledWith(false)
  expect(root.getAttribute('aria-checked')).toBe('true')
})

test('disabled and readOnly do not toggle', async () => {
  render(
    <>
      <Checkbox.Root aria-label="Off" disabled />
      <Checkbox.Root aria-label="Locked" readOnly defaultChecked />
    </>,
  )
  const off = screen.getByRole('checkbox', { name: 'Off' })
  const locked = screen.getByRole('checkbox', { name: 'Locked' })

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
        Terms
        <Checkbox.Root name="terms" required />
      </label>
    </form>,
  )
  const form = screen.getByTestId<HTMLFormElement>('form')
  const root = screen.getByRole('checkbox', { name: 'Terms' })

  expect(new FormData(form).get('terms')).toBe(null)
  expect(form.checkValidity()).toBe(false)

  await userEvent.click(screen.getByText('Terms'))
  expect(root.getAttribute('aria-checked')).toBe('true')
  expect(new FormData(form).get('terms')).toBe('on')
  expect(form.checkValidity()).toBe(true)
})
