import { render, screen } from '@testing-library/react'
import { Progress } from '.'

function Example({ value }: { value: number | null }) {
  return (
    <Progress.Root value={value}>
      <Progress.Label>Upload</Progress.Label>
      <Progress.Value data-testid="value" />
      <Progress.Track>
        <Progress.Indicator data-testid="indicator" />
      </Progress.Track>
    </Progress.Root>
  )
}

test('moves from indeterminate through progressing to complete', () => {
  const { rerender } = render(<Example value={null} />)
  const bar = screen.getByRole('progressbar', { name: 'Upload' })

  expect(bar.hasAttribute('aria-valuenow')).toBe(false)
  expect(bar.hasAttribute('data-indeterminate')).toBe(true)
  expect(screen.getByTestId('indicator').style.width).toBe('')
  expect(screen.getByTestId('value').textContent).toBe('')

  rerender(<Example value={30} />)
  expect(bar.getAttribute('aria-valuenow')).toBe('30')
  expect(bar.hasAttribute('data-indeterminate')).toBe(false)
  expect(bar.hasAttribute('data-progressing')).toBe(true)
  expect(screen.getByTestId('indicator').hasAttribute('data-progressing')).toBe(true)
  expect(screen.getByTestId('indicator').style.width).toBe('30%')
  expect(screen.getByTestId('value').textContent).toBe('30%')

  rerender(<Example value={100} />)
  expect(bar.hasAttribute('data-progressing')).toBe(false)
  expect(bar.hasAttribute('data-complete')).toBe(true)
})

test('format sets aria-valuetext and the rendered value', () => {
  render(
    <Progress.Root value={2} max={5} format={(value) => `step ${value} of 5`}>
      <Progress.Value />
    </Progress.Root>,
  )

  expect(screen.getByRole('progressbar').getAttribute('aria-valuetext')).toBe('step 2 of 5')
  expect(screen.getByText('step 2 of 5')).toBeTruthy()
})
