import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Popover } from '../popover'
import { Tooltip } from '.'

function Example({ delay = 0 }: { delay?: number }) {
  return (
    <Tooltip.Root delay={delay}>
      <Tooltip.Trigger>Save</Tooltip.Trigger>
      <Tooltip.Popup>Save changes</Tooltip.Popup>
    </Tooltip.Root>
  )
}

test('opens on hover with aria-describedby wiring and closes on leave', async () => {
  render(<Example />)
  const trigger = screen.getByRole('button', { name: 'Save' })
  expect(trigger.hasAttribute('aria-describedby')).toBe(false)

  await userEvent.hover(trigger)
  const popup = screen.getByRole('tooltip')

  expect(popup.textContent).toBe('Save changes')
  expect(popup.parentElement).toBe(document.body)
  expect(popup.getAttribute('data-side')).toBe('top')
  expect(trigger.getAttribute('aria-describedby')).toBe(popup.id)
  expect(trigger.hasAttribute('data-open')).toBe(true)

  await userEvent.unhover(trigger)
  await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull())
})

test('stays open while the pointer moves onto the popup, closes after leaving both', () => {
  vi.useFakeTimers()
  render(<Example />)
  const trigger = screen.getByRole('button', { name: 'Save' })

  fireEvent.pointerEnter(trigger)
  fireEvent.pointerLeave(trigger)
  act(() => vi.advanceTimersByTime(100))
  fireEvent.pointerEnter(screen.getByRole('tooltip'))
  act(() => vi.advanceTimersByTime(1000))
  expect(screen.queryByRole('tooltip')).not.toBeNull()

  fireEvent.pointerLeave(screen.getByRole('tooltip'))
  act(() => vi.advanceTimersByTime(149))
  expect(screen.queryByRole('tooltip')).not.toBeNull()
  act(() => vi.advanceTimersByTime(1))
  expect(screen.queryByRole('tooltip')).toBeNull()
  vi.useRealTimers()
})

test('stays mounted with data-closed until the exit animation finishes', async () => {
  let finish = () => {}
  const finished = new Promise<void>((resolve) => (finish = resolve))
  Element.prototype.getAnimations = () => [{ finished } as unknown as Animation]

  try {
    render(<Example />)
    const trigger = screen.getByRole('button', { name: 'Save' })
    await userEvent.hover(trigger)
    await userEvent.keyboard('{Escape}')
    const popup = screen.getByRole('tooltip')

    expect(popup.hasAttribute('data-closed')).toBe(true)
    expect(popup.hasAttribute('data-open')).toBe(false)
    expect(trigger.hasAttribute('aria-describedby')).toBe(false)

    await act(async () => finish())
    expect(screen.queryByRole('tooltip')).toBeNull()
  } finally {
    delete (Element.prototype as Partial<Element>).getAnimations
  }
})

test('waits for the delay, leaving earlier cancels it', () => {
  vi.useFakeTimers()
  render(<Example delay={500} />)
  const trigger = screen.getByRole('button', { name: 'Save' })

  fireEvent.pointerEnter(trigger)
  act(() => vi.advanceTimersByTime(499))
  expect(screen.queryByRole('tooltip')).toBeNull()
  act(() => vi.advanceTimersByTime(1))
  expect(screen.queryByRole('tooltip')).not.toBeNull()

  fireEvent.pointerLeave(trigger)
  fireEvent.pointerEnter(trigger)
  fireEvent.pointerLeave(trigger)
  act(() => vi.advanceTimersByTime(500))
  expect(screen.queryByRole('tooltip')).toBeNull()
  vi.useRealTimers()
})

test('opens on keyboard focus without delay, Escape and blur close', async () => {
  render(<Example delay={500} />)

  await userEvent.tab()
  expect(screen.queryByRole('tooltip')).not.toBeNull()

  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('tooltip')).toBeNull()

  await userEvent.tab()
  await userEvent.tab({ shift: true })
  expect(screen.queryByRole('tooltip')).not.toBeNull()
  await userEvent.tab()
  expect(screen.queryByRole('tooltip')).toBeNull()
})

test('Escape closes the tooltip before the popover under it, outside press still reaches the popover', async () => {
  render(
    <>
      <Popover.Root defaultOpen>
        <Popover.Trigger>Open</Popover.Trigger>
        <Popover.Popup>
          <Tooltip.Root delay={0}>
            <Tooltip.Trigger>Save</Tooltip.Trigger>
            <Tooltip.Popup>Save changes</Tooltip.Popup>
          </Tooltip.Root>
        </Popover.Popup>
      </Popover.Root>
      <Tooltip.Root delay={0}>
        <Tooltip.Trigger>Outside</Tooltip.Trigger>
        <Tooltip.Popup>Outside tip</Tooltip.Popup>
      </Tooltip.Root>
    </>,
  )

  await userEvent.hover(screen.getByRole('button', { name: 'Save' }))
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('tooltip')).toBeNull()
  expect(screen.queryByRole('dialog')).not.toBeNull()

  await userEvent.click(screen.getByRole('button', { name: 'Outside' }))
  expect(screen.queryByRole('dialog')).toBeNull()
})
