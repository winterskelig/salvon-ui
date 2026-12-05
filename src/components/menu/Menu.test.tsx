import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { Menu } from '.'

function Example({ onSelect, onOpenChange }: { onSelect?: () => void; onOpenChange?: (open: boolean) => void }) {
  const [compact, setCompact] = useState(false)
  const [sort, setSort] = useState('asc')

  return (
    <>
      <Menu.Root onOpenChange={onOpenChange}>
        <Menu.Trigger>Actions</Menu.Trigger>
        <Menu.Popup aria-label="Actions" placement="top-end">
          <Menu.Item onSelect={onSelect}>Copy</Menu.Item>
          <Menu.Item disabled>Cut</Menu.Item>
          <Menu.Item onSelect={(event) => event.preventDefault()}>Paste</Menu.Item>
          <Menu.Separator />
          <Menu.Group>
            <Menu.GroupLabel>View</Menu.GroupLabel>
            <Menu.CheckboxItem checked={compact} onCheckedChange={setCompact}>
              Compact
            </Menu.CheckboxItem>
          </Menu.Group>
          <Menu.RadioGroup value={sort} onValueChange={setSort} aria-label="Sort">
            <Menu.RadioItem value="asc">Ascending</Menu.RadioItem>
            <Menu.RadioItem value="desc">Descending</Menu.RadioItem>
          </Menu.RadioGroup>
        </Menu.Popup>
      </Menu.Root>
      <button>Outside</button>
    </>
  )
}

test('opens on click with menu aria wiring and focuses the first item', async () => {
  render(<Example />)
  const trigger = screen.getByRole('button', { name: 'Actions' })

  expect(screen.queryByRole('menu')).toBeNull()
  expect(trigger.getAttribute('aria-haspopup')).toBe('menu')
  expect(trigger.getAttribute('aria-expanded')).toBe('false')

  await userEvent.click(trigger)
  const popup = screen.getByRole('menu', { name: 'Actions' })

  expect(popup.parentElement).toBe(document.body)
  expect(trigger.getAttribute('aria-expanded')).toBe('true')
  expect(trigger.getAttribute('aria-controls')).toBe(popup.id)
  expect(popup.hasAttribute('data-open')).toBe(true)
  expect(popup.getAttribute('data-side')).toBe('top')
  expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Copy' }))
  expect(screen.getByRole('group', { name: 'View' })).toBeTruthy()
  expect(screen.getByRole('separator')).toBeTruthy()

  await userEvent.click(trigger)
  expect(screen.queryByRole('menu')).toBeNull()
})

test('trigger keyboard: Enter and ArrowDown focus the first item, ArrowUp the last', async () => {
  render(<Example />)
  const trigger = screen.getByRole('button', { name: 'Actions' })
  trigger.focus()

  await userEvent.keyboard('{Enter}')
  expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Copy' }))

  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('menu')).toBeNull()
  expect(document.activeElement).toBe(trigger)

  await userEvent.keyboard('{ArrowDown}')
  expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Copy' }))

  await userEvent.keyboard('{Escape}{ArrowUp}')
  expect(document.activeElement).toBe(screen.getByRole('menuitemradio', { name: 'Descending' }))
})

test('arrows skip disabled items and do not loop, Home/End jump, typeahead finds by first letters', async () => {
  render(<Example />)
  await userEvent.click(screen.getByRole('button', { name: 'Actions' }))
  const copy = screen.getByRole('menuitem', { name: 'Copy' })
  const paste = screen.getByRole('menuitem', { name: 'Paste' })
  const last = screen.getByRole('menuitemradio', { name: 'Descending' })

  expect(screen.getByRole('menuitem', { name: 'Cut' }).getAttribute('aria-disabled')).toBe('true')

  await userEvent.keyboard('{ArrowUp}')
  expect(document.activeElement).toBe(copy)

  await userEvent.keyboard('{ArrowDown}')
  expect(document.activeElement).toBe(paste)

  await userEvent.keyboard('{End}{ArrowDown}')
  expect(document.activeElement).toBe(last)

  await userEvent.keyboard('{Home}')
  expect(document.activeElement).toBe(copy)

  await userEvent.keyboard('de')
  expect(document.activeElement).toBe(last)
})

test('repeating a letter cycles through the items starting with it', async () => {
  render(<Example />)
  await userEvent.click(screen.getByRole('button', { name: 'Actions' }))

  await userEvent.keyboard('c')
  expect(document.activeElement).toBe(screen.getByRole('menuitemcheckbox', { name: 'Compact' }))

  await userEvent.keyboard('c')
  expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Copy' }))
})

test('select closes the menu and returns focus, preventDefault keeps it open, disabled does nothing', async () => {
  const onSelect = vi.fn()
  render(<Example onSelect={onSelect} />)
  const trigger = screen.getByRole('button', { name: 'Actions' })

  await userEvent.click(trigger)
  await userEvent.click(screen.getByRole('menuitem', { name: 'Cut' }))
  expect(screen.getByRole('menu')).toBeTruthy()

  await userEvent.click(screen.getByRole('menuitem', { name: 'Paste' }))
  expect(screen.getByRole('menu')).toBeTruthy()

  await userEvent.keyboard('{Home}{Enter}')
  expect(onSelect).toHaveBeenCalledTimes(1)
  expect(screen.queryByRole('menu')).toBeNull()
  expect(document.activeElement).toBe(trigger)

  await userEvent.keyboard('{ArrowDown} ')
  expect(onSelect).toHaveBeenCalledTimes(2)
  expect(screen.queryByRole('menu')).toBeNull()
})

test('checkbox and radio items report and reflect checked state', async () => {
  render(<Example />)
  const trigger = screen.getByRole('button', { name: 'Actions' })

  await userEvent.click(trigger)
  expect(screen.getByRole('menuitemcheckbox', { name: 'Compact' }).getAttribute('aria-checked')).toBe('false')
  expect(screen.getByRole('menuitemradio', { name: 'Ascending' }).getAttribute('aria-checked')).toBe('true')

  await userEvent.click(screen.getByRole('menuitemcheckbox', { name: 'Compact' }))
  await userEvent.click(trigger)
  await userEvent.click(screen.getByRole('menuitemradio', { name: 'Descending' }))
  await userEvent.click(trigger)

  expect(screen.getByRole('menuitemcheckbox', { name: 'Compact' }).hasAttribute('data-checked')).toBe(true)
  expect(screen.getByRole('menuitemradio', { name: 'Ascending' }).getAttribute('aria-checked')).toBe('false')
  expect(screen.getByRole('menuitemradio', { name: 'Descending' }).getAttribute('aria-checked')).toBe('true')
})

test('Tab and outside press close the menu', async () => {
  const onOpenChange = vi.fn()
  render(<Example onOpenChange={onOpenChange} />)
  const trigger = screen.getByRole('button', { name: 'Actions' })

  await userEvent.click(trigger)
  await userEvent.tab()
  expect(screen.queryByRole('menu')).toBeNull()

  await userEvent.click(trigger)
  await userEvent.click(screen.getByRole('button', { name: 'Outside' }))
  expect(screen.queryByRole('menu')).toBeNull()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Outside' }))
  expect(onOpenChange.mock.calls).toEqual([[true], [false], [true], [false]])
})
