import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ContextMenu } from '.'

function Example({ onSelect }: { onSelect?: () => void }) {
  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger>Area</ContextMenu.Trigger>
      <ContextMenu.Popup aria-label="Row actions">
        <ContextMenu.Item onSelect={onSelect}>Rename</ContextMenu.Item>
        <ContextMenu.Item>Delete</ContextMenu.Item>
      </ContextMenu.Popup>
    </ContextMenu.Root>
  )
}

test('opens at the pointer on contextmenu and suppresses the native menu', async () => {
  const onSelect = vi.fn()
  render(<Example onSelect={onSelect} />)
  const area = screen.getByText('Area')

  expect(screen.queryByRole('menu')).toBeNull()
  expect(fireEvent.contextMenu(area, { clientX: 40, clientY: 60 })).toBe(false)
  const popup = screen.getByRole('menu', { name: 'Row actions' })

  expect(area.hasAttribute('data-open')).toBe(true)
  expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Rename' }))
  // jsdom has a 0x0 viewport, so floating-ui shifts the x axis to 0
  await waitFor(() => expect(popup.style.top).toBe('60px'))

  await userEvent.keyboard('{Enter}')
  expect(onSelect).toHaveBeenCalledTimes(1)
  expect(screen.queryByRole('menu')).toBeNull()
})

test('Escape and a press on the area close it', async () => {
  render(<Example />)
  const area = screen.getByText('Area')

  fireEvent.contextMenu(area)
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('menu')).toBeNull()

  fireEvent.contextMenu(area)
  await userEvent.click(area)
  expect(screen.queryByRole('menu')).toBeNull()
})

test('opens on touch long-press, not on a tap or a moved finger', () => {
  vi.useFakeTimers()
  render(<Example />)
  const area = screen.getByText('Area')

  fireEvent.pointerDown(area, { pointerType: 'touch' })
  fireEvent.pointerUp(area, { pointerType: 'touch' })
  act(() => vi.advanceTimersByTime(1000))
  expect(screen.queryByRole('menu')).toBeNull()

  fireEvent.pointerDown(area, { pointerType: 'touch' })
  fireEvent.pointerMove(area, { pointerType: 'touch' })
  act(() => vi.advanceTimersByTime(1000))
  expect(screen.queryByRole('menu')).toBeNull()

  fireEvent.pointerDown(area, { pointerType: 'mouse' })
  act(() => vi.advanceTimersByTime(1000))
  expect(screen.queryByRole('menu')).toBeNull()

  fireEvent.pointerDown(area, { pointerType: 'touch' })
  act(() => vi.advanceTimersByTime(1000))
  expect(screen.getByRole('menu')).toBeTruthy()
  vi.useRealTimers()
})
