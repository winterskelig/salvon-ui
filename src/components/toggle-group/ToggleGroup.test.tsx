import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Toggle } from '../toggle'
import { ToggleGroup, type ToggleGroupProps } from '.'

function Example(props: ToggleGroupProps) {
  return (
    <ToggleGroup {...props}>
      <Toggle value="bold">Bold</Toggle>
      <Toggle value="italic">Italic</Toggle>
      <Toggle value="strike" disabled>
        Strike
      </Toggle>
      <Toggle value="underline">Underline</Toggle>
    </ToggleGroup>
  )
}

const pressed = () =>
  screen
    .getAllByRole('button')
    .filter((btn) => btn.getAttribute('aria-pressed') === 'true')
    .map((btn) => btn.textContent)

test('single mode keeps at most one toggle pressed', async () => {
  const onValueChange = vi.fn()
  render(<Example defaultValue={['bold']} onValueChange={onValueChange} />)

  expect(pressed()).toEqual(['Bold'])

  await userEvent.click(screen.getByRole('button', { name: 'Italic' }))
  expect(pressed()).toEqual(['Italic'])
  expect(onValueChange).toHaveBeenLastCalledWith(['italic'])

  await userEvent.click(screen.getByRole('button', { name: 'Italic' }))
  expect(pressed()).toEqual([])
  expect(onValueChange).toHaveBeenLastCalledWith([])
})

test('multiple mode toggles each value independently', async () => {
  const onValueChange = vi.fn()
  render(<Example multiple defaultValue={['bold']} onValueChange={onValueChange} />)

  await userEvent.click(screen.getByRole('button', { name: 'Underline' }))
  expect(pressed()).toEqual(['Bold', 'Underline'])
  expect(onValueChange).toHaveBeenLastCalledWith(['bold', 'underline'])

  await userEvent.click(screen.getByRole('button', { name: 'Bold' }))
  expect(pressed()).toEqual(['Underline'])
})

test('controlled value and onPressedChange of the toggle', async () => {
  const onPressedChange = vi.fn()
  render(
    <ToggleGroup value={['a']}>
      <Toggle value="a" onPressedChange={onPressedChange}>
        A
      </Toggle>
    </ToggleGroup>,
  )

  await userEvent.click(screen.getByRole('button'))
  expect(onPressedChange).toHaveBeenCalledWith(false)
  expect(pressed()).toEqual(['A'])
})

test('roving focus with a single tab stop, skipping disabled', async () => {
  render(
    <>
      <Example />
      <button>after</button>
    </>,
  )
  const [bold, italic, strike, underline] = screen.getAllByRole('button')

  expect([bold, italic, strike, underline].map((btn) => btn.tabIndex)).toEqual([0, -1, -1, -1])
  expect(screen.getByRole('group').getAttribute('data-orientation')).toBe('horizontal')

  await userEvent.tab()
  await userEvent.keyboard('{ArrowRight}{ArrowRight}')
  expect(document.activeElement).toBe(underline)
  expect(pressed()).toEqual([])

  await userEvent.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(bold)
  await userEvent.keyboard('{ArrowLeft}')
  expect(document.activeElement).toBe(underline)

  await userEvent.tab()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'after' }))
  await userEvent.tab({ shift: true })
  expect(document.activeElement).toBe(underline)
})

test('disabled group disables every toggle', async () => {
  render(<Example disabled />)

  expect(screen.getAllByRole('button').every((btn) => (btn as HTMLButtonElement).disabled)).toBe(true)
  expect(screen.getByRole('group').hasAttribute('data-disabled')).toBe(true)
})
