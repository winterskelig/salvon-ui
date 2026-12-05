import { ThemeProvider } from '@salvon/ui'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { theme } from '../theme'
import { demos } from './display'

function show(id: string) {
  const demo = demos.find((entry) => entry.id === id)!
  return render(
    <ThemeProvider theme={theme}>
      <demo.render />
    </ThemeProvider>,
  )
}

const css = () => Array.from(document.querySelectorAll('style'), (style) => style.textContent).join('')

test('every display component has a demo', () => {
  expect(demos.map((demo) => demo.id)).toEqual([
    'avatar',
    'card',
    'chip',
    'meter',
    'progress',
    'tabs',
    'accordion',
    'table',
  ])
  for (const demo of demos) expect(demo.description.length).toBeGreaterThan(0)
})

test('avatar swaps the fallback for a loaded image and keeps it for a broken one', () => {
  show('avatar')
  const [loaded] = screen.getAllByAltText('Maya Lindqvist')
  const [broken] = screen.getAllByAltText('Aiko Tanaka')

  expect(screen.getAllByText('JK')).toHaveLength(3)
  expect(screen.getAllByText('ML')).toHaveLength(3)

  fireEvent.load(loaded)
  expect(loaded.parentElement!.getAttribute('data-status')).toBe('loaded')
  expect(screen.getAllByText('ML')).toHaveLength(2)

  fireEvent.error(broken)
  expect(broken.parentElement!.getAttribute('data-status')).toBe('error')
  expect(broken.hasAttribute('hidden')).toBe(true)
  expect(screen.getAllByText('AT')).toHaveLength(3)
  expect(getComputedStyle(loaded.parentElement!).borderRadius).not.toBe('')
})

test('card renders every elevation from the theme', () => {
  show('card')

  for (const name of ['Flat', 'Raised', 'Floating', 'Overlay']) expect(screen.getByText(name)).toBeTruthy()
  expect(screen.getByText('Flat').parentElement!.getAttribute('data-elevation')).toBe('0')
  expect(screen.getByText('Overlay').parentElement!.getAttribute('data-elevation')).toBe('3')
  expect(screen.getByText('Blank').parentElement!.hasAttribute('data-blank')).toBe(true)
  expect(getComputedStyle(screen.getByText('Raised').parentElement!).boxShadow).toContain('1px 2px')
})

test('chips are removed, restored and toggled', async () => {
  show('chip')

  await userEvent.click(screen.getByRole('button', { name: 'Remove react' }))
  expect(screen.queryByText('react')).toBeNull()

  screen.getByText('headless').parentElement!.focus()
  await userEvent.keyboard('{Backspace}')
  expect(screen.queryByText('headless')).toBeNull()

  await userEvent.click(screen.getByRole('button', { name: 'Restore' }))
  expect(screen.getByText('react')).toBeTruthy()

  const push = screen.getByRole('button', { name: 'Push' })
  await userEvent.click(push)
  expect(push.getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByText('channels: Email, Push')).toBeTruthy()

  await userEvent.click(screen.getByRole('button', { name: 'Fax' }))
  expect(screen.getByText('channels: Email, Push')).toBeTruthy()
})

test('meter level follows the value', async () => {
  show('meter')
  const drive = screen.getByRole('meter', { name: 'Team drive' })

  expect(screen.getByRole('meter', { name: 'Database' }).getAttribute('data-level')).toBe('danger')
  expect(drive.getAttribute('data-level')).toBe('ok')

  await userEvent.click(screen.getByRole('button', { name: 'Add 30 GB' }))
  expect(drive.getAttribute('data-level')).toBe('warning')
  expect(drive.getAttribute('aria-valuetext')).toBe('150 GB of 200 GB, Getting full')

  await userEvent.click(screen.getByRole('button', { name: 'Add 30 GB' }))
  expect(drive.getAttribute('data-level')).toBe('danger')
})

test('progress runs to completion, the indeterminate bar has no value', () => {
  vi.useFakeTimers()
  try {
    show('progress')
    const upload = screen.getByRole('progressbar', { name: 'Uploading report.pdf' })

    expect(screen.getByRole('progressbar', { name: 'Syncing contacts' }).hasAttribute('aria-valuenow')).toBe(false)
    expect(screen.getByRole('progressbar', { name: 'Onboarding' }).getAttribute('aria-valuetext')).toBe('Step 2 of 5')

    fireEvent.click(screen.getByRole('button', { name: 'Start upload' }))
    act(() => void vi.advanceTimersByTime(500))
    expect(upload.getAttribute('aria-valuenow')).toBe('20')
    expect(upload.hasAttribute('data-progressing')).toBe(true)

    act(() => void vi.advanceTimersByTime(5000))
    expect(upload.getAttribute('aria-valuenow')).toBe('100')
    expect(upload.hasAttribute('data-complete')).toBe(true)
    expect(screen.getByRole('button', { name: 'Upload again' })).toBeTruthy()
  } finally {
    vi.useRealTimers()
  }
})

test('tabs switch panels in both orientations', async () => {
  show('tabs')

  await userEvent.click(screen.getByRole('tab', { name: 'Activity' }))
  expect(screen.getByText('value: activity')).toBeTruthy()
  expect(screen.getByText(/Maya merged/)).toBeTruthy()

  await userEvent.click(screen.getByRole('tab', { name: 'Billing' }))
  expect(screen.getByText('value: activity')).toBeTruthy()

  screen.getByRole('tab', { name: 'Profile' }).focus()
  await userEvent.keyboard('{ArrowDown}')
  expect(screen.getByRole('tab', { name: 'Notifications' }).getAttribute('aria-selected')).toBe('true')
  expect(screen.getByText(/email or push/)).toBeTruthy()
})

test('accordion opens one item in single mode and several in multiple mode', async () => {
  show('accordion')
  const expanded = () =>
    screen
      .getAllByRole('button')
      .filter((button) => button.getAttribute('aria-expanded') === 'true')
      .map((button) => button.textContent)

  expect(expanded()).toEqual(['Does the kit ship any styles?', 'Status', 'Role'])

  await userEvent.click(screen.getByRole('button', { name: 'How do theme modes work?' }))
  await userEvent.click(screen.getByRole('button', { name: 'Last activity' }))
  await userEvent.click(screen.getByRole('button', { name: 'Is server rendering supported?' }))
  expect(expanded()).toEqual(['How do theme modes work?', 'Status', 'Role', 'Last activity'])
  expect(css()).toContain('grid-template-rows:0fr')
})

test('table sorts, selects, filters to empty and shows loading', async () => {
  show('table')
  const table = screen.getByRole('table')
  const names = () =>
    within(table)
      .getAllByRole('row')
      .slice(1, -1)
      .map((row) => row.querySelector('td:nth-of-type(2) div div div')?.textContent)

  expect(names()[0]).toBe('Aiko Tanaka')

  await userEvent.click(screen.getByRole('button', { name: 'Spend' }))
  await userEvent.click(screen.getByRole('button', { name: 'Spend' }))
  expect(names()[0]).toBe('Lena Fischer')
  expect(screen.getByRole('columnheader', { name: 'Spend' }).getAttribute('aria-sort')).toBe('descending')

  const all = screen.getByRole('checkbox', { name: 'Select all members' })
  await userEvent.click(screen.getByRole('checkbox', { name: 'Select Lena Fischer' }))
  expect(screen.getByText('1 selected')).toBeTruthy()
  expect(all.getAttribute('aria-checked')).toBe('mixed')

  await userEvent.click(all)
  expect(screen.getByText('6 selected')).toBeTruthy()
  expect(all.getAttribute('aria-checked')).toBe('true')
  const suspended = screen.getByText('Omar Haddad').closest('tr')!
  expect(suspended.hasAttribute('data-disabled')).toBe(true)
  expect(suspended.hasAttribute('data-selected')).toBe(false)

  await userEvent.click(screen.getByRole('button', { name: 'Expired 0' }))
  expect(screen.getByText(/No expired members/)).toBeTruthy()

  await userEvent.click(screen.getByRole('button', { name: 'Show all members' }))
  expect(names()).toHaveLength(7)

  await userEvent.click(screen.getByRole('button', { name: 'Reload' }))
  expect(screen.getByRole('status').textContent).toBe('Loading members…')
  expect(table.getAttribute('aria-busy')).toBe('true')
})
