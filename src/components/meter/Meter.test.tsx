import { render, screen } from '@testing-library/react'
import { Meter } from '.'

test('exposes value, range and label through aria', () => {
  render(
    <Meter.Root value={4} max={10} format={(value) => `${value} GB of 10 GB`}>
      <Meter.Label>Storage</Meter.Label>
      <Meter.Value />
      <Meter.Track>
        <Meter.Indicator data-testid="indicator" />
      </Meter.Track>
    </Meter.Root>,
  )
  const meter = screen.getByRole('meter', { name: 'Storage' })

  expect(meter.getAttribute('aria-valuenow')).toBe('4')
  expect(meter.getAttribute('aria-valuemin')).toBe('0')
  expect(meter.getAttribute('aria-valuemax')).toBe('10')
  expect(meter.getAttribute('aria-valuetext')).toBe('4 GB of 10 GB')
  expect(screen.getByText('4 GB of 10 GB').getAttribute('aria-hidden')).toBe('true')
  expect(screen.getByTestId('indicator').style.width).toBe('40%')
})

test('value falls back to a percentage and the indicator is clamped', () => {
  render(
    <Meter.Root value={150} min={50} max={100}>
      <Meter.Value />
      <Meter.Indicator data-testid="indicator" />
    </Meter.Root>,
  )

  expect(screen.getByRole('meter').hasAttribute('aria-valuetext')).toBe(false)
  expect(screen.getByText('100%')).toBeTruthy()
  expect(screen.getByTestId('indicator').style.width).toBe('100%')
})

test('parts throw outside Root', () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  expect(() => render(<Meter.Indicator />)).toThrow('Meter parts must be rendered inside <Meter.Root>')
  error.mockRestore()
})
