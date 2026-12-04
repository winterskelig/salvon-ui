import { render, screen } from '@testing-library/react'
import { useState } from 'react'
import userEvent from '@testing-library/user-event'
import { InputNumber } from '.'
import type { InputNumberRootProps } from '.'

function setup(props: InputNumberRootProps = {}) {
  const onValueChange = vi.fn()
  render(
    <InputNumber.Root onValueChange={onValueChange} {...props}>
      <InputNumber.Decrement>-</InputNumber.Decrement>
      <InputNumber.Input />
      <InputNumber.Increment>+</InputNumber.Increment>
    </InputNumber.Root>,
  )
  return { input: screen.getByRole('spinbutton') as HTMLInputElement, onValueChange }
}

test('only digits and one separator can be typed, comma becomes a dot', async () => {
  const { input, onValueChange } = setup()

  await userEvent.type(input, '1a2,5.x,7')
  expect(input.value).toBe('12.57')
  expect(onValueChange.mock.calls.map(([v]) => v)).toEqual([1, 12, 12.5, 12.57])

  await userEvent.tab()
  expect(onValueChange).toHaveBeenCalledTimes(4)
  expect(input.getAttribute('aria-valuenow')).toBe('12.57')
})

test('replacing a character mid-text keeps the caret in place', async () => {
  const { input } = setup({ defaultValue: 125 })

  await userEvent.type(input, ',', { initialSelectionStart: 1, initialSelectionEnd: 1 })
  expect(input.value).toBe('1.25')
  expect(input.selectionStart).toBe(2)
})

test('decimalSeparator="both" keeps the typed comma', async () => {
  const { input, onValueChange } = setup({ decimalSeparator: 'both', precision: 2 })

  await userEvent.type(input, '3,5')
  expect(input.value).toBe('3,5')

  await userEvent.tab()
  expect(onValueChange).toHaveBeenCalledWith(3.5)
  expect(input.value).toBe('3,50')
})

test('clamps and rounds on commit, not while typing', async () => {
  const { input, onValueChange } = setup({ min: 10, max: 20, precision: 1 })

  await userEvent.type(input, '5')
  expect(input.value).toBe('5')
  expect(onValueChange).toHaveBeenLastCalledWith(5)
  await userEvent.keyboard('{Enter}')
  expect(input.value).toBe('10.0')
  expect(onValueChange.mock.calls.map(([v]) => v)).toEqual([5, 10])
  await userEvent.tab()
  expect(onValueChange).toHaveBeenCalledTimes(2)

  await userEvent.clear(input)
  await userEvent.type(input, '15.26')
  await userEvent.tab()
  expect(input.value).toBe('15.3')

  await userEvent.clear(input)
  await userEvent.type(input, '99-')
  await userEvent.tab()
  expect(input.value).toBe('20.0')
  expect(input.getAttribute('aria-valuemin')).toBe('10')
  expect(input.getAttribute('aria-valuemax')).toBe('20')
})

test('precision 0 blocks separators, minus only when min allows it', async () => {
  const { input } = setup({ precision: 0 })

  await userEvent.type(input, '-1.5')
  expect(input.value).toBe('-15')
})

test('typing emits live, text that is not a number yet emits null', async () => {
  const { input, onValueChange } = setup()

  await userEvent.type(input, '-1.5')
  expect(onValueChange.mock.calls.map(([v]) => v)).toEqual([-1, -1.5])

  await userEvent.clear(input)
  expect(onValueChange).toHaveBeenLastCalledWith(null)
  expect(input.hasAttribute('aria-valuenow')).toBe(false)
})

test('controlled echo does not reformat the text or move the caret while typing', async () => {
  function Controlled() {
    const [value, setValue] = useState<number | null>(1.5)
    return (
      <InputNumber.Root value={value} onValueChange={setValue} precision={2} max={100}>
        <InputNumber.Input />
      </InputNumber.Root>
    )
  }
  render(<Controlled />)
  const input = screen.getByRole('spinbutton') as HTMLInputElement
  expect(input.value).toBe('1.50')

  await userEvent.type(input, '2', { initialSelectionStart: 1, initialSelectionEnd: 1 })
  expect(input.value).toBe('12.50')
  expect(input.selectionStart).toBe(2)

  await userEvent.clear(input)
  await userEvent.type(input, '7.')
  expect(input.value).toBe('7.')
  await userEvent.type(input, '0019')
  expect(input.value).toBe('7.0019')
  expect(input.getAttribute('aria-valuenow')).toBe('7.0019')

  await userEvent.tab()
  expect(input.value).toBe('7.00')
  expect(input.getAttribute('aria-valuenow')).toBe('7')
})

test('empty input commits null', async () => {
  const { input, onValueChange } = setup({ defaultValue: 4 })

  await userEvent.clear(input)
  await userEvent.tab()
  expect(onValueChange.mock.calls).toEqual([[null]])
  expect(input.hasAttribute('aria-valuenow')).toBe(false)
})

test('arrow keys step the value', async () => {
  const { input, onValueChange } = setup({ defaultValue: 0.1, step: 0.2, max: 0.4 })

  input.focus()
  await userEvent.keyboard('{ArrowUp}')
  expect(onValueChange).toHaveBeenLastCalledWith(0.3)
  await userEvent.keyboard('{ArrowUp}')
  expect(input.value).toBe('0.4')
  await userEvent.keyboard('{ArrowDown}{ArrowDown}')
  expect(input.value).toBe('0')
})

test('buttons step and disable at the bounds', async () => {
  const { input } = setup({ defaultValue: 1, min: 0, max: 2 })
  const inc = screen.getByRole('button', { name: '+' }) as HTMLButtonElement
  const dec = screen.getByRole('button', { name: '-' }) as HTMLButtonElement

  await userEvent.click(inc)
  expect(input.value).toBe('2')
  expect(inc.disabled).toBe(true)
  expect(inc.hasAttribute('data-disabled')).toBe(true)

  await userEvent.click(dec)
  await userEvent.click(dec)
  expect(input.value).toBe('0')
  expect(dec.disabled).toBe(true)
})

test('controlled value and readOnly', async () => {
  const { input, onValueChange } = setup({ value: 5, readOnly: true })

  input.focus()
  await userEvent.keyboard('{ArrowUp}')
  expect(onValueChange).not.toHaveBeenCalled()
  expect(input.value).toBe('5')
  expect(input.readOnly).toBe(true)
})
