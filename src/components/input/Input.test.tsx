import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Input } from '.'

test('onValueChange receives the value and the event next to onChange', async () => {
  const onChange = vi.fn()
  const onValueChange = vi.fn()
  render(<Input onChange={onChange} onValueChange={onValueChange} />)
  const input = screen.getByRole('textbox') as HTMLInputElement

  await userEvent.type(input, 'ab')
  expect(input.value).toBe('ab')
  expect(onChange).toHaveBeenCalledTimes(2)
  expect(onValueChange).toHaveBeenCalledTimes(2)
  expect(onValueChange.mock.calls[1][0]).toBe('ab')
  expect(onValueChange.mock.calls[1][1].target).toBe(input)
})

test('works controlled', async () => {
  const onValueChange = vi.fn()
  render(<Input value="a" onValueChange={onValueChange} />)
  const input = screen.getByRole('textbox') as HTMLInputElement

  await userEvent.type(input, 'b')
  expect(onValueChange).toHaveBeenCalledWith('ab', expect.anything())
  expect(input.value).toBe('a')
})

test('exposes invalid, disabled and focused state', async () => {
  const { rerender } = render(<Input invalid />)
  const input = screen.getByRole('textbox')

  expect(input.getAttribute('aria-invalid')).toBe('true')
  expect(input.hasAttribute('data-invalid')).toBe(true)
  expect(input.hasAttribute('data-focused')).toBe(false)

  await userEvent.click(input)
  expect(input.hasAttribute('data-focused')).toBe(true)
  await userEvent.tab()
  expect(input.hasAttribute('data-focused')).toBe(false)

  rerender(<Input disabled />)
  expect(input.hasAttribute('aria-invalid')).toBe(false)
  expect(input.hasAttribute('data-invalid')).toBe(false)
  expect(input.hasAttribute('data-disabled')).toBe(true)
})
