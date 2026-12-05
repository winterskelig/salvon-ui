import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Chip } from '.'

test('static chip is not interactive', () => {
  render(
    <Chip.Root data-testid="chip">
      <Chip.Label>React</Chip.Label>
    </Chip.Root>,
  )
  const chip = screen.getByTestId('chip')

  expect(chip.hasAttribute('role')).toBe(false)
  expect(chip.hasAttribute('tabindex')).toBe(false)
  expect(chip.hasAttribute('data-clickable')).toBe(false)
})

test('clickable chip acts as a button with keyboard support', async () => {
  const onClick = vi.fn()
  render(
    <Chip.Root onClick={onClick}>
      <Chip.Label>React</Chip.Label>
    </Chip.Root>,
  )
  const chip = screen.getByRole('button', { name: 'React' })

  expect(chip.hasAttribute('data-clickable')).toBe(true)
  await userEvent.click(chip)
  await userEvent.keyboard('{Enter}')
  await userEvent.keyboard(' ')
  expect(onClick).toHaveBeenCalledTimes(3)
})

test('remove button and Backspace/Delete on the focused chip remove it', async () => {
  const onClick = vi.fn()
  const onRemove = vi.fn()
  render(
    <Chip.Root onClick={onClick} onRemove={onRemove} data-testid="chip">
      <Chip.Label>React</Chip.Label>
      <Chip.Remove aria-label="Remove" />
    </Chip.Root>,
  )
  const chip = screen.getByTestId('chip')

  expect(chip.hasAttribute('data-removable')).toBe(true)
  await userEvent.click(screen.getByRole('button', { name: 'Remove' }))
  expect(onRemove).toHaveBeenCalledTimes(1)
  expect(onClick).not.toHaveBeenCalled()

  chip.focus()
  await userEvent.keyboard('{Backspace}')
  await userEvent.keyboard('{Delete}')
  expect(onRemove).toHaveBeenCalledTimes(3)
})

test('disabled chip blocks click and removal', async () => {
  const onClick = vi.fn()
  const onRemove = vi.fn()
  render(
    <Chip.Root disabled onClick={onClick} onRemove={onRemove} data-testid="chip">
      <Chip.Label>React</Chip.Label>
      <Chip.Remove aria-label="Remove" />
    </Chip.Root>,
  )
  const chip = screen.getByTestId('chip')

  expect(chip.getAttribute('aria-disabled')).toBe('true')
  expect(chip.hasAttribute('data-disabled')).toBe(true)
  expect(chip.hasAttribute('tabindex')).toBe(false)

  await userEvent.click(chip)
  await userEvent.click(screen.getByRole('button', { name: 'Remove' }))
  expect(onClick).not.toHaveBeenCalled()
  expect(onRemove).not.toHaveBeenCalled()
})
