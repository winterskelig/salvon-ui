import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Radio } from '../radio'
import { RadioGroup, type RadioGroupProps } from '.'

function Example(props: RadioGroupProps) {
  return (
    <RadioGroup aria-label="Size" {...props}>
      <Radio.Root value="s" aria-label="S">
        <Radio.Indicator data-testid="dot-s" />
      </Radio.Root>
      <Radio.Root value="m" aria-label="M" disabled>
        <Radio.Indicator data-testid="dot-m" />
      </Radio.Root>
      <Radio.Root value="l" aria-label="L">
        <Radio.Indicator data-testid="dot-l" />
      </Radio.Root>
    </RadioGroup>
  )
}

const checked = () =>
  screen
    .getAllByRole('radio')
    .filter((radio) => radio.getAttribute('aria-checked') === 'true')
    .map((radio) => radio.getAttribute('aria-label'))

test('click checks a radio and shows its indicator', async () => {
  const onValueChange = vi.fn()
  render(<Example onValueChange={onValueChange} />)

  expect(screen.getByRole('radiogroup', { name: 'Size' })).toBeTruthy()
  expect(checked()).toEqual([])
  expect(screen.queryByTestId('dot-l')).toBeNull()

  await userEvent.click(screen.getByRole('radio', { name: 'L' }))
  expect(checked()).toEqual(['L'])
  expect(screen.getByTestId('dot-l').hasAttribute('data-checked')).toBe(true)
  expect(onValueChange).toHaveBeenCalledWith('l')

  await userEvent.click(screen.getByRole('radio', { name: 'L' }))
  expect(onValueChange).toHaveBeenCalledTimes(1)
})

test('tab focuses without checking, arrows move and check, space checks', async () => {
  render(<Example />)
  const [s, m, l] = screen.getAllByRole('radio')

  expect([s, m, l].map((radio) => radio.tabIndex)).toEqual([0, -1, -1])

  await userEvent.tab()
  expect(document.activeElement).toBe(s)
  expect(checked()).toEqual([])

  await userEvent.keyboard('{Enter}')
  expect(checked()).toEqual([])
  await userEvent.keyboard(' ')
  expect(checked()).toEqual(['S'])

  await userEvent.keyboard('{ArrowDown}')
  expect(document.activeElement).toBe(l)
  expect(checked()).toEqual(['L'])
  expect([s, m, l].map((radio) => radio.tabIndex)).toEqual([-1, -1, 0])

  await userEvent.keyboard('{ArrowRight}')
  expect(checked()).toEqual(['S'])
  await userEvent.keyboard('{ArrowLeft}')
  expect(checked()).toEqual(['L'])
})

test('checked radio is the tab stop', () => {
  render(<Example defaultValue="l" />)

  expect(screen.getAllByRole('radio').map((radio) => radio.tabIndex)).toEqual([-1, -1, 0])
})

test('hidden native inputs submit the value with a form', async () => {
  const { container } = render(
    <form>
      <Example name="size" defaultValue="s" />
    </form>,
  )
  const form = container.querySelector('form')!

  expect(new FormData(form).get('size')).toBe('s')

  await userEvent.click(screen.getByRole('radio', { name: 'L' }))
  expect(new FormData(form).get('size')).toBe('l')
  expect(container.querySelectorAll('input[type="radio"][aria-hidden="true"]').length).toBe(3)
})

test('disabled group', async () => {
  render(<Example disabled />)

  await userEvent.click(screen.getByRole('radio', { name: 'S' }))
  expect(checked()).toEqual([])
  expect(screen.getByRole('radiogroup').getAttribute('aria-disabled')).toBe('true')
})
