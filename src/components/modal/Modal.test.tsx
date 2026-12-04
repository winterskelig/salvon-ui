import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Modal, type ModalPopupProps, type ModalRootProps } from '.'

function Example({ popup, ...root }: ModalRootProps & { popup?: ModalPopupProps }) {
  return (
    <Modal.Root {...root}>
      <Modal.Trigger>Open</Modal.Trigger>
      <Modal.Backdrop data-testid="backdrop" />
      <Modal.Popup {...popup}>
        <Modal.Title>Delete file</Modal.Title>
        <Modal.Description>This cannot be undone</Modal.Description>
        <button>Confirm</button>
        <Modal.Close>Cancel</Modal.Close>
      </Modal.Popup>
    </Modal.Root>
  )
}

test('opens from the trigger with dialog aria wiring', async () => {
  render(<Example />)
  const trigger = screen.getByRole('button', { name: 'Open' })

  expect(screen.queryByRole('dialog')).toBeNull()
  expect(trigger.getAttribute('aria-expanded')).toBe('false')

  await userEvent.click(trigger)
  const popup = screen.getByRole('dialog', { name: 'Delete file' })

  expect(popup.parentElement).toBe(document.body)
  expect(popup.getAttribute('aria-modal')).toBe('true')
  expect(popup.getAttribute('aria-labelledby')).toBe(screen.getByRole('heading', { name: 'Delete file' }).id)
  expect(popup.getAttribute('aria-describedby')).toBe(screen.getByText('This cannot be undone').id)
  expect(popup.hasAttribute('data-open')).toBe(true)
  expect(trigger.getAttribute('aria-expanded')).toBe('true')
  expect(trigger.getAttribute('aria-controls')).toBe(popup.id)
  expect(screen.getByTestId('backdrop').hasAttribute('data-open')).toBe(true)
})

test('traps focus, locks scroll and restores both on Escape', async () => {
  render(<Example />)
  const trigger = screen.getByRole('button', { name: 'Open' })

  await userEvent.click(trigger)
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Confirm' }))
  expect(document.body.style.overflow).toBe('hidden')

  await userEvent.tab()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancel' }))
  await userEvent.tab()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Confirm' }))

  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.queryByTestId('backdrop')).toBeNull()
  expect(document.activeElement).toBe(trigger)
  expect(document.body.style.overflow).toBe('')
})

test('closes on backdrop press and on Close, not on a press inside', async () => {
  const onOpenChange = vi.fn()
  render(<Example onOpenChange={onOpenChange} />)

  await userEvent.click(screen.getByRole('button', { name: 'Open' }))
  await userEvent.click(screen.getByRole('button', { name: 'Confirm' }))
  expect(screen.queryByRole('dialog')).not.toBeNull()

  await userEvent.click(screen.getByTestId('backdrop'))
  expect(screen.queryByRole('dialog')).toBeNull()

  await userEvent.click(screen.getByRole('button', { name: 'Open' }))
  await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(onOpenChange.mock.calls).toEqual([[true], [false], [true], [false]])
})

test('closeOnEscape and closeOnBackdropPress disable each dismissal', async () => {
  render(<Example defaultOpen popup={{ closeOnEscape: false, closeOnBackdropPress: false }} />)

  await userEvent.keyboard('{Escape}')
  await userEvent.click(screen.getByTestId('backdrop'))
  expect(screen.queryByRole('dialog')).not.toBeNull()

  await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('dismissible={false} blocks Escape, backdrop press and Close', async () => {
  const onOpenChange = vi.fn()
  render(<Example defaultOpen dismissible={false} onOpenChange={onOpenChange} />)
  const close = screen.getByRole('button', { name: 'Cancel' }) as HTMLButtonElement

  expect(close.disabled).toBe(true)
  await userEvent.keyboard('{Escape}')
  await userEvent.click(screen.getByTestId('backdrop'))
  await userEvent.click(close)
  expect(screen.queryByRole('dialog')).not.toBeNull()
  expect(onOpenChange).not.toHaveBeenCalled()
})

test('controlled open follows the prop', async () => {
  const onOpenChange = vi.fn()
  render(<Example open onOpenChange={onOpenChange} />)

  await userEvent.keyboard('{Escape}')
  expect(onOpenChange).toHaveBeenCalledWith(false)
  expect(screen.queryByRole('dialog')).not.toBeNull()
})

test('popup and backdrop stay mounted with data-closed until the exit animation ends', async () => {
  let finish = () => {}
  const finished = new Promise<void>((resolve) => (finish = resolve))
  Element.prototype.getAnimations = () => [{ finished } as unknown as Animation]

  render(<Example defaultOpen />)
  await userEvent.keyboard('{Escape}')

  expect(screen.getByRole('dialog', { hidden: true }).hasAttribute('data-closed')).toBe(true)
  expect(screen.getByTestId('backdrop').hasAttribute('data-closed')).toBe(true)

  await act(async () => finish())
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.queryByTestId('backdrop')).toBeNull()

  delete (Element.prototype as Partial<Element>).getAnimations
})
