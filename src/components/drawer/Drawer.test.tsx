import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeProvider, createTheme } from '../../system'
import { Drawer, type DrawerSide } from '.'

function Example({ side, dismissible }: { side?: DrawerSide; dismissible?: boolean }) {
  return (
    <Drawer.Root dismissible={dismissible}>
      <Drawer.Trigger>Open</Drawer.Trigger>
      <Drawer.Backdrop data-testid="backdrop" />
      <Drawer.Popup side={side}>
        <Drawer.Title>Task</Drawer.Title>
        <Drawer.Description>Details</Drawer.Description>
        <Drawer.Close>Close</Drawer.Close>
      </Drawer.Popup>
    </Drawer.Root>
  )
}

test('opens as a modal dialog pinned to its side', async () => {
  render(<Example side="left" />)

  await userEvent.click(screen.getByRole('button', { name: 'Open' }))
  const popup = screen.getByRole('dialog', { name: 'Task' })

  expect(popup.getAttribute('aria-modal')).toBe('true')
  expect(popup.getAttribute('aria-describedby')).toBe(screen.getByText('Details').id)
  expect(popup.getAttribute('data-side')).toBe('left')
  expect(getComputedStyle(popup).position).toBe('fixed')
  expect(getComputedStyle(popup).left).toBe('0px')
  expect(getComputedStyle(popup).right).toBe('auto')
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Close' }))
})

test('side defaults to right', async () => {
  render(<Example />)

  await userEvent.click(screen.getByRole('button', { name: 'Open' }))
  expect(screen.getByRole('dialog').getAttribute('data-side')).toBe('right')
})

test('dismisses on Escape, backdrop press and Close', async () => {
  render(<Example />)
  const trigger = screen.getByRole('button', { name: 'Open' })

  await userEvent.click(trigger)
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(trigger)

  await userEvent.click(trigger)
  await userEvent.click(screen.getByTestId('backdrop'))
  expect(screen.queryByRole('dialog')).toBeNull()

  await userEvent.click(trigger)
  await userEvent.click(screen.getByRole('button', { name: 'Close' }))
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('dismissible={false} blocks dismissal', async () => {
  render(<Example dismissible={false} />)

  await userEvent.click(screen.getByRole('button', { name: 'Open' }))
  await userEvent.keyboard('{Escape}')
  await userEvent.click(screen.getByTestId('backdrop'))
  expect(screen.queryByRole('dialog')).not.toBeNull()
})

test('is themed under the Drawer key, not Modal', async () => {
  const theme = createTheme({
    components: {
      Modal: { slotProps: { popup: { 'aria-label': 'modal' } } },
      Drawer: { slotProps: { popup: { side: 'bottom' } }, styles: { backdrop: { opacity: 0.5 } } },
    },
  })
  render(
    <ThemeProvider theme={theme}>
      <Example />
    </ThemeProvider>,
  )

  await userEvent.click(screen.getByRole('button', { name: 'Open' }))
  expect(screen.getByRole('dialog').getAttribute('data-side')).toBe('bottom')
  expect(screen.getByRole('dialog').hasAttribute('aria-label')).toBe(false)
  expect(getComputedStyle(screen.getByTestId('backdrop')).opacity).toBe('0.5')
})
