import { ThemeProvider } from '@salvon/ui'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { theme } from '../theme'
import { demos } from './selection'

function show(id: string) {
  const demo = demos.find((entry) => entry.id === id)!
  render(
    <ThemeProvider theme={theme}>
      <demo.render />
    </ThemeProvider>,
  )
}

const checked = (role: string) =>
  screen
    .getAllByRole(role)
    .filter((el) => el.getAttribute('aria-checked') === 'true')
    .map((el) => el.textContent || el.parentElement?.textContent)

test('covers every selection component', () => {
  expect(demos.map((demo) => demo.id)).toEqual([
    'checkbox',
    'checkbox-group',
    'radio-group',
    'switch',
    'slider',
    'select',
  ])
})

test('checkbox: label click toggles the controlled checkbox', async () => {
  show('checkbox')

  expect(screen.getByRole('checkbox', { name: 'Indeterminate' }).getAttribute('aria-checked')).toBe('mixed')
  expect(screen.getByRole<HTMLButtonElement>('checkbox', { name: 'Disabled' }).disabled).toBe(true)

  await userEvent.click(screen.getByText('Accept terms'))
  expect(screen.getByRole('checkbox', { name: 'Accept terms' }).getAttribute('aria-checked')).toBe('true')
  expect(screen.getByText('checked: true')).toBeTruthy()
})

test('checkbox-group: parent follows the children and selects all', async () => {
  show('checkbox-group')
  const group = within(screen.getByRole('group', { name: 'Notification channels' }))
  const parent = group.getByRole('checkbox', { name: 'All channels' })

  expect(parent.getAttribute('aria-checked')).toBe('mixed')
  await userEvent.click(parent)
  expect(parent.getAttribute('aria-checked')).toBe('true')
  expect(screen.getByText('value: ["email","sms","push"]')).toBeTruthy()

  await userEvent.click(group.getByRole('checkbox', { name: 'SMS' }))
  expect(parent.getAttribute('aria-checked')).toBe('mixed')

  const toppings = within(screen.getByRole('group', { name: 'Toppings' }))
  await userEvent.click(toppings.getByRole('checkbox', { name: 'Peppers' }))
  await userEvent.click(toppings.getByRole('checkbox', { name: 'Onions' }))
  expect(toppings.getAllByRole('checkbox').map((el) => el.getAttribute('aria-checked'))).toEqual([
    'false',
    'false',
    'true',
    'true',
  ])
})

test('radio-group: click and arrows change the value, disabled radio is skipped', async () => {
  show('radio-group')
  const group = within(screen.getByRole('radiogroup', { name: 'Plan' }))

  await userEvent.click(group.getByRole('radio', { name: 'Team' }))
  expect(screen.getByText('value: team')).toBeTruthy()

  await userEvent.keyboard('{ArrowDown}')
  expect(screen.getByText('value: free')).toBeTruthy()
  expect(screen.getByRole('radiogroup', { name: 'Size' }).getAttribute('data-orientation')).toBe('horizontal')
})

test('switch: toggles the controlled switch', async () => {
  show('switch')
  const wifi = screen.getByRole('switch', { name: 'Wi-Fi' })

  await userEvent.click(wifi)
  expect(wifi.getAttribute('aria-checked')).toBe('false')
  expect(screen.getByText('checked: false')).toBeTruthy()
  expect(checked('switch')).toHaveLength(3)
})

test('slider: keyboard moves single and range thumbs', async () => {
  show('slider')

  screen.getByRole('slider', { name: 'Volume' }).focus()
  await userEvent.keyboard('{ArrowRight}')
  expect(screen.getByText('value: 41')).toBeTruthy()
  expect(screen.getByText('committed: 41')).toBeTruthy()

  screen.getByRole('slider', { name: 'Maximum price' }).focus()
  await userEvent.keyboard('{End}')
  expect(screen.getByText('$20 – $200')).toBeTruthy()
  expect(screen.getByRole('slider', { name: 'Vertical' }).getAttribute('aria-orientation')).toBe('vertical')
})

test('select: single, tags, free solo and remote search', async () => {
  show('select')

  const single = screen.getByRole<HTMLInputElement>('combobox', { name: 'Single' })
  expect(single.value).toBe('React')
  await userEvent.click(single)
  expect(screen.getByRole('listbox').parentElement?.hasAttribute('data-open')).toBe(true)
  await userEvent.click(screen.getByRole('option', { name: 'Svelte' }))
  expect(screen.getByText('value: "svelte"')).toBeTruthy()
  expect(screen.queryByRole('listbox')).toBeNull()

  const multiple = screen.getByRole('combobox', { name: 'Multiple with tags' })
  expect(screen.getByText('+1')).toBeTruthy()
  await userEvent.click(multiple)
  await userEvent.click(screen.getByRole('button', { name: 'Remove Grace Hopper' }))
  expect(screen.getByText('value: ["ada","linus"]')).toBeTruthy()

  const solo = screen.getByRole('combobox', { name: 'Free solo' })
  await userEvent.type(solo, 'urgent{Enter}')
  expect(screen.getByText('value: ["bug","urgent"]')).toBeTruthy()

  const remote = screen.getByRole('combobox', { name: 'Remote search' })
  await userEvent.click(remote)
  expect(screen.getByText('Type to search cities')).toBeTruthy()
  await userEvent.type(remote, 'ber')
  expect(screen.getByText('Searching…')).toBeTruthy()
  await userEvent.click(await screen.findByRole('option', { name: 'Berlin' }))
  expect(screen.getByText('value: "berlin"')).toBeTruthy()

  expect(screen.getByRole<HTMLInputElement>('combobox', { name: 'Disabled' }).disabled).toBe(true)
  expect(screen.getByRole('combobox', { name: 'Error' }).getAttribute('aria-invalid')).toBe('true')
})
