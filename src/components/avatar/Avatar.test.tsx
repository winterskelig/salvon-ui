import { fireEvent, render, screen } from '@testing-library/react'
import { Avatar } from '.'

function Example({ src }: { src?: string }) {
  return (
    <Avatar.Root data-testid="avatar">
      <Avatar.Image src={src} alt="Jan Kowalski" data-testid="image" />
      <Avatar.Fallback>JK</Avatar.Fallback>
    </Avatar.Root>
  )
}

test('shows the fallback until the image loads', () => {
  render(<Example src="/jan.png" />)
  const image = screen.getByTestId('image')

  expect(screen.getByTestId('avatar').getAttribute('data-status')).toBe('loading')
  expect(image.hasAttribute('hidden')).toBe(true)
  expect(screen.getByText('JK')).toBeTruthy()

  fireEvent.load(image)
  expect(screen.getByTestId('avatar').getAttribute('data-status')).toBe('loaded')
  expect(image.hasAttribute('hidden')).toBe(false)
  expect(screen.queryByText('JK')).toBeNull()
})

test('shows the fallback when the image fails, retries on a new src', () => {
  const { rerender } = render(<Example src="/broken.png" />)
  const image = screen.getByTestId('image')

  fireEvent.error(image)
  expect(screen.getByTestId('avatar').getAttribute('data-status')).toBe('error')
  expect(image.hasAttribute('hidden')).toBe(true)
  expect(screen.getByText('JK')).toBeTruthy()

  rerender(<Example src="/jan.png" />)
  expect(screen.getByTestId('avatar').getAttribute('data-status')).toBe('loading')
})

test('shows the fallback without src or image', () => {
  const { unmount } = render(<Example />)
  expect(screen.getByTestId('avatar').getAttribute('data-status')).toBe('error')
  expect(screen.getByText('JK')).toBeTruthy()
  unmount()

  render(
    <Avatar.Root data-testid="avatar">
      <Avatar.Fallback>JK</Avatar.Fallback>
    </Avatar.Root>,
  )
  expect(screen.getByTestId('avatar').getAttribute('data-status')).toBe('idle')
  expect(screen.getByText('JK')).toBeTruthy()
})
