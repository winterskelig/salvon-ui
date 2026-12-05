import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PinPad } from '.'
import type { PinPadRootProps } from '.'

function setup(props: PinPadRootProps = {}) {
  const onValueChange = vi.fn()
  const onComplete = vi.fn()
  render(
    <PinPad.Root length={4} onValueChange={onValueChange} onComplete={onComplete} {...props}>
      {[0, 1, 2, 3].map((i) => (
        <PinPad.Input key={i} index={i} />
      ))}
    </PinPad.Root>,
  )
  return { cells: screen.getAllByRole('textbox') as HTMLInputElement[], onValueChange, onComplete }
}

const values = (cells: HTMLInputElement[]) => cells.map((c) => c.value)

test('first cell is focused, typing uppercases, advances and completes', async () => {
  const { cells, onValueChange, onComplete } = setup()
  expect(document.activeElement).toBe(cells[0])

  await userEvent.keyboard('a1 b')
  expect(values(cells)).toEqual(['A', '1', 'B', ''])
  expect(document.activeElement).toBe(cells[3])
  expect(onValueChange).toHaveBeenLastCalledWith('A1B', ['A', '1', 'B', ''])
  expect(onComplete).not.toHaveBeenCalled()

  await userEvent.keyboard('2')
  expect(onComplete).toHaveBeenCalledWith('A1B2', ['A', '1', 'B', '2'])
  expect(cells[3].hasAttribute('data-filled')).toBe(true)
  expect(screen.getByRole('group').hasAttribute('data-complete')).toBe(true)

  await userEvent.keyboard('9')
  expect(values(cells)).toEqual(['A', '1', 'B', '9'])
  expect(document.activeElement).toBe(cells[3])
})

test('backspace clears the last cell in place, then walks back', async () => {
  const { cells } = setup({ defaultValue: ['1', '2', '3', '4'] })
  await userEvent.click(cells[3])

  await userEvent.keyboard('{Backspace}')
  expect(values(cells)).toEqual(['1', '2', '3', ''])
  expect(document.activeElement).toBe(cells[3])

  await userEvent.keyboard('{Backspace}')
  expect(document.activeElement).toBe(cells[2])

  await userEvent.keyboard('{Backspace}')
  expect(values(cells)).toEqual(['1', '2', '', ''])
  expect(document.activeElement).toBe(cells[1])

  await userEvent.keyboard('{Backspace}{Backspace}')
  expect(values(cells)).toEqual(['', '', '', ''])
  expect(document.activeElement).toBe(cells[0])
})

test('arrows move between cells and stop at the edges', async () => {
  const { cells } = setup()

  await userEvent.keyboard('{ArrowLeft}')
  expect(document.activeElement).toBe(cells[0])
  await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}')
  expect(document.activeElement).toBe(cells[3])
  await userEvent.keyboard('{Meta>}a{/Meta}')
  expect(document.activeElement).toBe(cells[0])
})

test('paste fills all cells from the start', async () => {
  const { cells, onComplete } = setup({ defaultValue: ['9', '9', '9', '9'] })

  await userEvent.click(cells[2])
  await userEvent.paste(' a b ')
  expect(values(cells)).toEqual(['A', 'B', '', ''])
  expect(document.activeElement).toBe(cells[2])
  expect(onComplete).not.toHaveBeenCalled()

  await userEvent.paste('12 34 56')
  expect(values(cells)).toEqual(['1', '2', '3', '4'])
  expect(document.activeElement).toBe(cells[3])
  expect(onComplete).toHaveBeenCalledWith('1234', ['1', '2', '3', '4'])
})

test('controlled value and autoFocus off', async () => {
  const { cells, onValueChange } = setup({ value: ['1'], autoFocus: false })
  expect(document.activeElement).toBe(document.body)

  await userEvent.type(cells[1], '7')
  expect(onValueChange).toHaveBeenCalledWith('17', ['1', '7', '', ''])
  expect(values(cells)).toEqual(['1', '', '', ''])
  expect(cells[1].getAttribute('aria-label')).toBe('Character 2 of 4')
})
