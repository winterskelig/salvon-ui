import { act, render, renderHook, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useScrollLock } from '../../hook/use-scroll-lock'
import { Popover } from '.'

function Example({ onOpenChange, modal }: { onOpenChange?: (open: boolean) => void; modal?: boolean }) {
  return (
    <>
      <Popover.Root onOpenChange={onOpenChange} modal={modal}>
        <Popover.Trigger>Open</Popover.Trigger>
        <Popover.Popup aria-label="Settings" placement="top-start">
          <button>First</button>
          <Popover.Close>Close</Popover.Close>
        </Popover.Popup>
      </Popover.Root>
      <button>Outside</button>
    </>
  )
}

test('opens on trigger click with dialog aria wiring', async () => {
  render(<Example />)
  const trigger = screen.getByRole('button', { name: 'Open' })

  expect(screen.queryByRole('dialog')).toBeNull()
  expect(trigger.getAttribute('aria-expanded')).toBe('false')
  expect(trigger.getAttribute('aria-haspopup')).toBe('dialog')

  await userEvent.click(trigger)
  const popup = screen.getByRole('dialog', { name: 'Settings' })

  expect(popup.parentElement).toBe(document.body)
  expect(trigger.getAttribute('aria-expanded')).toBe('true')
  expect(trigger.getAttribute('aria-controls')).toBe(popup.id)
  expect(trigger.hasAttribute('data-open')).toBe(true)
  expect(popup.hasAttribute('data-open')).toBe(true)
  expect(popup.getAttribute('data-side')).toBe('top')

  await userEvent.click(trigger)
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('non-modal: moves focus in, tabbing out closes and returns focus to the trigger', async () => {
  render(<Example />)
  const trigger = screen.getByRole('button', { name: 'Open' })

  await userEvent.click(trigger)
  expect(screen.getByRole('dialog').hasAttribute('aria-modal')).toBe(false)
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'First' }))

  await userEvent.tab()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Close' }))
  await userEvent.tab()
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(trigger)

  await userEvent.click(trigger)
  await userEvent.tab({ shift: true })
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(trigger)

  await userEvent.click(trigger)
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(trigger)
})

test('modal: traps Tab and restores focus on Escape', async () => {
  render(<Example modal />)
  const trigger = screen.getByRole('button', { name: 'Open' })

  await userEvent.click(trigger)
  expect(screen.getByRole('dialog').getAttribute('aria-modal')).toBe('true')
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'First' }))

  await userEvent.tab()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Close' }))
  await userEvent.tab()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'First' }))
  await userEvent.tab({ shift: true })
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Close' }))

  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(trigger)
})

test('closes on outside press and on Close, not on inside press', async () => {
  const onOpenChange = vi.fn()
  render(<Example onOpenChange={onOpenChange} />)

  await userEvent.click(screen.getByRole('button', { name: 'Open' }))
  await userEvent.click(screen.getByRole('button', { name: 'First' }))
  expect(screen.queryByRole('dialog')).not.toBeNull()

  await userEvent.click(screen.getByRole('button', { name: 'Outside' }))
  expect(screen.queryByRole('dialog')).toBeNull()

  await userEvent.click(screen.getByRole('button', { name: 'Open' }))
  await userEvent.click(screen.getByRole('button', { name: 'Close' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(onOpenChange.mock.calls).toEqual([[true], [false], [true], [false]])
})

test('controlled open follows the prop', async () => {
  const onOpenChange = vi.fn()
  render(
    <Popover.Root open onOpenChange={onOpenChange}>
      <Popover.Trigger>Open</Popover.Trigger>
      <Popover.Popup>Content</Popover.Popup>
    </Popover.Root>,
  )

  await userEvent.keyboard('{Escape}')
  expect(onOpenChange).toHaveBeenCalledWith(false)
  expect(screen.queryByRole('dialog')).not.toBeNull()
})

test('nested popovers close one at a time, topmost first', async () => {
  render(
    <>
      <Popover.Root>
        <Popover.Trigger>Outer</Popover.Trigger>
        <Popover.Popup aria-label="outer">
          <Popover.Root>
            <Popover.Trigger>Inner</Popover.Trigger>
            <Popover.Popup aria-label="inner">
              <button>Leaf</button>
            </Popover.Popup>
          </Popover.Root>
        </Popover.Popup>
      </Popover.Root>
      <button>Outside</button>
    </>,
  )

  await userEvent.click(screen.getByRole('button', { name: 'Outer' }))
  await userEvent.click(screen.getByRole('button', { name: 'Inner' }))
  await userEvent.click(screen.getByRole('button', { name: 'Leaf' }))
  expect(screen.getAllByRole('dialog')).toHaveLength(2)

  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('dialog', { name: 'inner' })).toBeNull()
  expect(screen.queryByRole('dialog', { name: 'outer' })).not.toBeNull()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Inner' }))

  await userEvent.click(screen.getByRole('button', { name: 'Inner' }))
  await userEvent.click(screen.getByRole('button', { name: 'Outside' }))
  expect(screen.queryByRole('dialog', { name: 'inner' })).toBeNull()
  expect(screen.queryByRole('dialog', { name: 'outer' })).not.toBeNull()

  await userEvent.click(screen.getByRole('button', { name: 'Outside' }))
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('useScrollLock locks body scroll until the last lock is released', () => {
  document.body.style.overflow = 'auto'
  const first = renderHook(() => useScrollLock())
  const second = renderHook(() => useScrollLock())
  expect(document.body.style.overflow).toBe('hidden')

  first.unmount()
  expect(document.body.style.overflow).toBe('hidden')
  second.unmount()
  expect(document.body.style.overflow).toBe('auto')
})

test('stays mounted with data-closed until the exit animation finishes', async () => {
  let finish = () => {}
  const finished = new Promise<void>((resolve) => (finish = resolve))
  Element.prototype.getAnimations = () => [{ finished } as unknown as Animation]
  const onOpenChange = vi.fn()

  try {
    render(<Example onOpenChange={onOpenChange} />)
    const trigger = screen.getByRole('button', { name: 'Open' })
    await userEvent.click(trigger)
    await userEvent.keyboard('{Escape}')
    const popup = screen.getByRole('dialog')

    expect(popup.hasAttribute('data-closed')).toBe(true)
    expect(popup.hasAttribute('data-open')).toBe(false)
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(trigger)

    await userEvent.keyboard('{Escape}')
    await userEvent.tab()
    expect(onOpenChange.mock.calls).toEqual([[true], [false]])
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Outside' }))

    await act(async () => finish())
    expect(screen.queryByRole('dialog')).toBeNull()
  } finally {
    delete (Element.prototype as Partial<Element>).getAnimations
  }
})
