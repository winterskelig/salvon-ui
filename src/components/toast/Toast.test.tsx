import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeProvider, createTheme } from '../../system'
import { Toast, Toaster, toast } from '.'

// jsdom has no pointer capture, sonner calls it on pointerdown
Element.prototype.setPointerCapture = () => {}

afterEach(async () => {
  act(() => void toast.dismiss())
  await waitFor(() => expect(document.querySelector('[data-sonner-toast]')).toBeNull())
})

test('preset renders the parts with data-type and the toaster icon', async () => {
  render(<Toaster icons={{ success: <svg data-testid="ok" />, close: 'x' }} />)
  act(() => void toast.success('Saved', 'All changes stored'))

  const title = await screen.findByText('Saved')
  expect(title.parentElement!.getAttribute('data-type')).toBe('success')
  expect(screen.getByText('All changes stored')).toBeTruthy()
  expect(screen.getByTestId('ok').parentElement!.getAttribute('aria-hidden')).toBe('true')
  expect(screen.getByRole('button', { name: 'Close' }).textContent).toBe('x')
})

test('close button dismisses the toast', async () => {
  render(<Toaster />)
  act(() => void toast.error('Failed', undefined, { duration: Infinity }))

  await userEvent.click(await screen.findByRole('button', { name: 'Close' }))
  await waitFor(() => expect(screen.queryByText('Failed')).toBeNull())
})

test('action runs its handler and closes, preventDefault keeps the toast', async () => {
  const onClick = vi.fn()
  render(<Toaster duration={Infinity} />)
  act(() => void toast.info('Removed', undefined, { action: { label: 'Undo', onClick } }))
  act(() => void toast.info('Kept', undefined, { action: { label: 'Stay', onClick: (e) => e.preventDefault() } }))

  await userEvent.click(await screen.findByRole('button', { name: 'Undo' }))
  await userEvent.click(screen.getByRole('button', { name: 'Stay' }))

  expect(onClick).toHaveBeenCalledTimes(1)
  await waitFor(() => expect(screen.queryByText('Removed')).toBeNull())
  expect(screen.getByText('Kept')).toBeTruthy()
})

test('auto-closes after duration and pauses while hovered', async () => {
  render(<Toaster duration={100} />)
  act(() => void toast('Hovered'))
  act(() => void toast.warning('Gone'))

  const root = (await screen.findByText('Hovered')).parentElement!
  await userEvent.hover(root)
  expect(root.hasAttribute('data-paused')).toBe(true)

  await waitFor(() => expect(screen.queryByText('Gone')).toBeNull())
  expect(screen.getByText('Hovered')).toBeTruthy()

  await userEvent.unhover(root)
  await waitFor(() => expect(screen.queryByText('Hovered')).toBeNull())
})

test('progress follows the duration and is absent without auto-close', async () => {
  render(<Toaster />)
  act(
    () =>
      void toast.custom((id) => (
        <Toast.Root toastId={id} duration={3000}>
          <Toast.Progress data-testid="timed" />
        </Toast.Root>
      )),
  )
  act(
    () =>
      void toast.custom((id) => (
        <Toast.Root toastId={id} duration={Infinity}>
          <Toast.Title>Sticky</Toast.Title>
          <Toast.Progress data-testid="sticky" />
        </Toast.Root>
      )),
  )

  expect((await screen.findByTestId('timed')).style.animationDuration).toBe('3000ms')
  expect(document.head.textContent).toContain('@keyframes')
  expect(screen.getByText('Sticky')).toBeTruthy()
  expect(screen.queryByTestId('sticky')).toBeNull()
})

test('theme supplies toaster and slot props and styles, ex wins over theme', async () => {
  const theme = createTheme({
    components: {
      Toast: {
        slotProps: { toaster: { duration: Infinity }, close: { 'aria-label': 'Zamknij' } },
        styles: { title: { padding: 4 } },
      },
    },
  })
  render(
    <ThemeProvider theme={theme}>
      <Toaster />
    </ThemeProvider>,
  )
  act(
    () =>
      void toast.custom((id) => (
        <Toast.Root toastId={id}>
          <Toast.Title ex={{ padding: 8 }}>Themed</Toast.Title>
          <Toast.Close />
          <Toast.Progress data-testid="bar" />
        </Toast.Root>
      )),
  )

  expect(getComputedStyle(await screen.findByText('Themed')).padding).toBe('8px')
  expect(screen.getByRole('button', { name: 'Zamknij' })).toBeTruthy()
  expect(screen.queryByTestId('bar')).toBeNull()
})
