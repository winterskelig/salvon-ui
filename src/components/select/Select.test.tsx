import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Chip } from '../chip'
import { Select, type SelectOption, type SelectRootProps } from '.'

const fruits: SelectOption<string>[] = [
  { value: 'apple', label: 'Apple' },
  { value: 'apricot', label: 'Apricot' },
  { value: 'banana', label: 'Banana', disabled: true },
  { value: 'cherry', label: 'Cherry' },
]

function Example(props: Partial<SelectRootProps<string>> & { limit?: number }) {
  const { limit, ...root } = props
  return (
    <>
      <Select.Root options={fruits} {...(root as SelectRootProps<string>)}>
        <Select.Control data-testid="control">
          <Select.Tags<string> limit={limit}>
            {(option) => (
              <Select.Tag option={option} data-testid="tag">
                <Chip.Label>{option.label}</Chip.Label>
                <Chip.Remove aria-label={`Remove ${option.label}`} />
              </Select.Tag>
            )}
          </Select.Tags>
          <Select.Input aria-label="Fruit" />
          <Select.Clear aria-label="Clear" />
          <Select.Trigger aria-label="Toggle" />
        </Select.Control>
        <Select.Popup data-testid="popup">
          <Select.Loading>Loading</Select.Loading>
          <Select.Empty>No results</Select.Empty>
          <Select.List />
        </Select.Popup>
      </Select.Root>
      <button>Outside</button>
    </>
  )
}

function Single(props: Partial<SelectRootProps<string>>) {
  return (
    <Select.Root options={fruits} {...(props as SelectRootProps<string>)}>
      <Select.Control>
        <Select.Input aria-label="Fruit" />
        <Select.Clear aria-label="Clear" />
      </Select.Control>
      <Select.Popup>
        <Select.Empty>No results</Select.Empty>
        <Select.List />
      </Select.Popup>
    </Select.Root>
  )
}

const names = () => screen.queryAllByRole('option').map((option) => option.textContent)

test('single: typing filters, arrows highlight, Enter selects and closes', async () => {
  const onValueChange = vi.fn()
  render(<Single onValueChange={onValueChange} />)
  const input = screen.getByRole<HTMLInputElement>('combobox', { name: 'Fruit' })

  expect(input.getAttribute('aria-expanded')).toBe('false')
  expect(screen.queryByRole('listbox')).toBeNull()

  await userEvent.type(input, 'ÁP')
  const list = screen.getByRole('listbox')
  expect(list.parentElement?.parentElement).toBe(document.body)
  expect(input.getAttribute('aria-expanded')).toBe('true')
  expect(input.getAttribute('aria-controls')).toBe(list.id)
  expect(names()).toEqual(['Apple', 'Apricot'])
  expect(input.hasAttribute('aria-activedescendant')).toBe(false)

  await userEvent.keyboard('{ArrowDown}{ArrowDown}')
  const apricot = screen.getByRole('option', { name: 'Apricot' })
  expect(input.getAttribute('aria-activedescendant')).toBe(apricot.id)
  expect(apricot.hasAttribute('data-highlighted')).toBe(true)
  expect(document.activeElement).toBe(input)

  await userEvent.keyboard('{Enter}')
  expect(onValueChange).toHaveBeenCalledTimes(1)
  expect(onValueChange.mock.calls[0][0]).toBe('apricot')
  expect(onValueChange.mock.calls[0][1]).toEqual(fruits[1])
  expect(onValueChange.mock.calls[0][2]).toMatchObject({ reason: 'selectOption', details: { option: fruits[1] } })
  expect(input.value).toBe('Apricot')
  expect(screen.queryByRole('listbox')).toBeNull()

  await userEvent.keyboard('{ArrowDown}')
  expect(names()).toHaveLength(4)
  const selected = screen.getByRole('option', { name: 'Apricot' })
  expect(selected.getAttribute('aria-selected')).toBe('true')
  expect(selected.hasAttribute('data-selected')).toBe(true)
  expect(input.getAttribute('aria-activedescendant')).toBe(selected.id)
})

test('keyboard skips disabled options, wraps, Home/End jump', async () => {
  render(<Single />)
  const input = screen.getByRole('combobox')
  const active = () => document.getElementById(input.getAttribute('aria-activedescendant')!)?.textContent

  input.focus()
  await userEvent.keyboard('{ArrowUp}')
  expect(active()).toBe('Cherry')
  await userEvent.keyboard('{ArrowUp}')
  expect(active()).toBe('Apricot')
  await userEvent.keyboard('{Home}')
  expect(active()).toBe('Apple')
  await userEvent.keyboard('{End}{ArrowDown}')
  expect(active()).toBe('Apple')

  const banana = screen.getByRole('option', { name: 'Banana' })
  expect(banana.getAttribute('aria-disabled')).toBe('true')
  expect(banana.hasAttribute('data-disabled')).toBe(true)
  await userEvent.click(banana)
  expect(screen.getByRole('listbox')).not.toBeNull()
})

test('Escape closes first, then clears; emptying the input clears the value', async () => {
  const onValueChange = vi.fn()
  render(<Single defaultValue="apple" onValueChange={onValueChange} />)
  const input = screen.getByRole<HTMLInputElement>('combobox')

  await userEvent.click(input)
  expect(screen.getByRole('listbox')).not.toBeNull()

  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('listbox')).toBeNull()
  expect(input.value).toBe('Apple')

  await userEvent.keyboard('{Escape}')
  expect(input.value).toBe('')
  expect(onValueChange.mock.calls[0].slice(0, 2)).toEqual([null, null])
  expect(onValueChange.mock.calls[0][2].reason).toBe('clear')
  expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull()

  await userEvent.type(input, 'che{ArrowDown}{Enter}')
  expect(input.value).toBe('Cherry')
  await userEvent.clear(input)
  expect(onValueChange).toHaveBeenLastCalledWith(null, null, expect.objectContaining({ reason: 'clear' }))

  await userEvent.type(input, 'zzz')
  expect(screen.getByText('No results')).not.toBeNull()
  await userEvent.tab()
  expect(input.value).toBe('')
  expect(screen.queryByText('No results')).toBeNull()
})

test('multiple: stays open, toggles, tags, Backspace removes the last tag', async () => {
  const onValueChange = vi.fn()
  render(<Example multiple onValueChange={onValueChange} />)
  const input = screen.getByRole<HTMLInputElement>('combobox')

  await userEvent.click(screen.getByTestId('control'))
  expect(document.activeElement).toBe(input)
  expect(screen.getByRole('listbox').getAttribute('aria-multiselectable')).toBe('true')

  await userEvent.click(screen.getByRole('option', { name: 'Apple' }))
  await userEvent.click(screen.getByRole('option', { name: 'Cherry' }))
  expect(screen.getByRole('listbox')).not.toBeNull()
  expect(document.activeElement).toBe(input)
  expect(onValueChange).toHaveBeenLastCalledWith(
    ['apple', 'cherry'],
    [fruits[0], fruits[3]],
    expect.objectContaining({ reason: 'selectOption' }),
  )
  expect(screen.getAllByTestId('tag').map((tag) => tag.textContent)).toEqual(['Apple', 'Cherry'])
  expect(input.value).toBe('')

  await userEvent.click(screen.getByRole('option', { name: 'Apple' }))
  expect(onValueChange).toHaveBeenLastCalledWith(['cherry'], [fruits[3]], expect.objectContaining({ reason: 'removeOption' }))

  await userEvent.keyboard('{Backspace}')
  expect(onValueChange).toHaveBeenLastCalledWith([], [], expect.objectContaining({ reason: 'removeOption' }))
  expect(screen.queryAllByTestId('tag')).toHaveLength(0)

  await userEvent.click(screen.getByRole('button', { name: 'Outside' }))
  expect(screen.queryByRole('listbox')).toBeNull()
})

test('multiple: tag remove button, clear button, trigger, limit and maxOptions', async () => {
  const onValueChange = vi.fn()
  render(
    <Example multiple defaultValue={['apple', 'apricot', 'cherry']} maxOptions={3} limit={2} onValueChange={onValueChange} />,
  )

  expect(screen.getAllByTestId('tag')).toHaveLength(2)
  expect(screen.getByTestId('control').textContent).toContain('+1')

  await userEvent.click(screen.getByRole('button', { name: 'Toggle' }))
  expect(screen.getAllByTestId('tag')).toHaveLength(3)
  expect(screen.getByRole('option', { name: 'Apple' }).hasAttribute('data-disabled')).toBe(false)

  await userEvent.click(screen.getByRole('button', { name: 'Remove Apricot' }))
  expect(onValueChange).toHaveBeenLastCalledWith(
    ['apple', 'cherry'],
    [fruits[0], fruits[3]],
    expect.objectContaining({ reason: 'removeOption', event: expect.anything(), details: { option: fruits[1] } }),
  )
  expect(screen.getByRole('listbox')).not.toBeNull()

  await userEvent.click(screen.getByRole('button', { name: 'Toggle' }))
  expect(screen.queryByRole('listbox')).toBeNull()

  await userEvent.click(screen.getByRole('button', { name: 'Clear' }))
  expect(onValueChange).toHaveBeenLastCalledWith([], [], expect.objectContaining({ reason: 'clear' }))
  expect(screen.queryAllByTestId('tag')).toHaveLength(0)
})

test('maxOptions disables unselected options once reached', async () => {
  render(<Example multiple defaultValue={['apple']} maxOptions={1} />)

  await userEvent.click(screen.getByRole('combobox'))
  expect(screen.getByRole('option', { name: 'Apple' }).hasAttribute('data-disabled')).toBe(false)
  expect(screen.getByRole('option', { name: 'Cherry' }).hasAttribute('data-disabled')).toBe(true)
})

test('freeSolo commits typed text on Enter and on blur', async () => {
  const onValueChange = vi.fn()
  render(<Example multiple freeSolo onValueChange={onValueChange} />)
  const input = screen.getByRole<HTMLInputElement>('combobox')

  await userEvent.type(input, 'kiwi')
  expect(screen.queryByTestId('popup')).toBeNull()
  await userEvent.keyboard('{Enter}')
  expect(onValueChange).toHaveBeenLastCalledWith(
    ['kiwi'],
    [{ value: 'kiwi', label: 'kiwi' }],
    expect.objectContaining({ reason: 'createOption' }),
  )
  expect(input.value).toBe('')

  await userEvent.type(input, 'plum')
  await userEvent.tab()
  expect(onValueChange).toHaveBeenLastCalledWith(['kiwi', 'plum'], expect.anything(), expect.objectContaining({ reason: 'blur' }))
  expect(screen.getAllByTestId('tag').map((tag) => tag.textContent)).toEqual(['kiwi', 'plum'])
})

test('loading, error and disabled states; controlled value and remote search', async () => {
  const onSearchChange = vi.fn()
  const { rerender } = render(<Example options={[]} loading error filter={false} onSearchChange={onSearchChange} />)
  const input = screen.getByRole<HTMLInputElement>('combobox')

  expect(input.getAttribute('aria-invalid')).toBe('true')
  expect(screen.getByTestId('control').hasAttribute('data-error')).toBe(true)
  expect(screen.getByTestId('control').hasAttribute('data-loading')).toBe(true)

  await userEvent.type(input, 'zz')
  expect(onSearchChange).toHaveBeenLastCalledWith('zz')
  expect(screen.getByText('Loading')).not.toBeNull()
  expect(screen.queryByText('No results')).toBeNull()

  rerender(<Example options={fruits} filter={false} value="cherry" />)
  expect(names()).toHaveLength(4)
  await userEvent.click(screen.getByRole('option', { name: 'Apple' }))
  expect(screen.getAllByTestId('tag').map((tag) => tag.textContent)).toEqual(['Cherry'])

  rerender(<Example disabled value="cherry" />)
  expect(input.disabled).toBe(true)
  await userEvent.click(screen.getByTestId('control'))
  expect(screen.queryByRole('listbox')).toBeNull()
})

test('moving the highlight re-renders only the affected options', async () => {
  const renders: string[] = []
  render(
    <Select.Root options={fruits}>
      <Select.Control>
        <Select.Input aria-label="Fruit" />
      </Select.Control>
      <Select.Popup>
        <Select.List<string>>
          {(option) => (
            <Select.Option option={option}>
              {(props, state) => {
                renders.push(option.value)
                return <li {...props}>{state.selected ? `✓ ${option.label}` : option.label}</li>
              }}
            </Select.Option>
          )}
        </Select.List>
      </Select.Popup>
    </Select.Root>,
  )

  screen.getByRole('combobox').focus()
  await userEvent.keyboard('{ArrowDown}')
  renders.length = 0
  await userEvent.keyboard('{ArrowDown}')
  expect(renders.sort()).toEqual(['apple', 'apricot'])

  await userEvent.keyboard('{Enter}{ArrowDown}')
  expect(screen.getByRole('option', { name: '✓ Apricot' })).not.toBeNull()
})

test('clicking the label focuses the input without opening, pressing the control opens', async () => {
  render(
    <>
      <label htmlFor="fruit">Pick a fruit</label>
      <Select.Root options={fruits}>
        <Select.Control data-testid="control">
          <Select.Input id="fruit" />
        </Select.Control>
        <Select.Popup>
          <Select.List />
        </Select.Popup>
      </Select.Root>
    </>,
  )

  await userEvent.click(screen.getByText('Pick a fruit'))
  expect(document.activeElement).toBe(screen.getByRole('combobox'))
  expect(screen.queryByRole('listbox')).toBeNull()

  await userEvent.click(screen.getByTestId('control'))
  expect(screen.getByRole('listbox')).toBeTruthy()
})
