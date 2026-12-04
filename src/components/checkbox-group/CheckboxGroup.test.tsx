import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Checkbox } from '../checkbox'
import { CheckboxGroup } from '.'

function Items() {
  return (
    <>
      <Checkbox.Root value="a" aria-label="A" />
      <Checkbox.Root value="b" aria-label="B" />
      <Checkbox.Root value="c" aria-label="C" />
    </>
  )
}

const checked = () =>
  screen
    .getAllByRole('checkbox')
    .filter((el) => el.getAttribute('aria-checked') === 'true')
    .map((el) => el.getAttribute('aria-label'))

test('membership follows checkbox value', async () => {
  const onValueChange = vi.fn()
  render(
    <CheckboxGroup defaultValue={['b']} onValueChange={onValueChange}>
      <Items />
    </CheckboxGroup>,
  )
  expect(checked()).toEqual(['B'])

  await userEvent.click(screen.getByRole('checkbox', { name: 'A' }))
  expect(onValueChange).toHaveBeenLastCalledWith(['b', 'a'], ['b'])
  expect(checked()).toEqual(['A', 'B'])

  await userEvent.click(screen.getByRole('checkbox', { name: 'B' }))
  expect(onValueChange).toHaveBeenLastCalledWith(['a'], ['b', 'a'])
  expect(checked()).toEqual(['A'])
})

test('onValueChange may return a replacement value', async () => {
  render(
    <CheckboxGroup defaultValue={['a']} onValueChange={(value) => value.slice(-1)}>
      <Items />
    </CheckboxGroup>,
  )

  await userEvent.click(screen.getByRole('checkbox', { name: 'C' }))
  expect(checked()).toEqual(['C'])
})

test('controlled value only changes through the consumer', async () => {
  const onValueChange = vi.fn()
  render(
    <CheckboxGroup value={['a']} onValueChange={onValueChange}>
      <Items />
    </CheckboxGroup>,
  )

  await userEvent.click(screen.getByRole('checkbox', { name: 'B' }))
  expect(onValueChange).toHaveBeenCalledWith(['a', 'b'], ['a'])
  expect(checked()).toEqual(['A'])
})

test('disabled and name reach every checkbox', async () => {
  const { rerender } = render(
    <form data-testid="form">
      <CheckboxGroup name="letters" defaultValue={['a', 'c']}>
        <Items />
      </CheckboxGroup>
    </form>,
  )
  const form = screen.getByTestId<HTMLFormElement>('form')
  expect(new FormData(form).getAll('letters')).toEqual(['a', 'c'])

  rerender(
    <form data-testid="form">
      <CheckboxGroup name="letters" defaultValue={['a', 'c']} disabled>
        <Items />
      </CheckboxGroup>
    </form>,
  )
  const group = screen.getByRole('group')
  expect(group.hasAttribute('data-disabled')).toBe(true)

  await userEvent.click(screen.getByRole('checkbox', { name: 'B' }))
  expect(checked()).toEqual(['A', 'C'])
  expect(screen.getByRole<HTMLButtonElement>('checkbox', { name: 'B' }).disabled).toBe(true)
})
