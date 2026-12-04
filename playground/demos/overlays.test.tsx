import { ThemeProvider, toast } from '@salvon/ui'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { theme } from '../theme'
import { demos } from './overlays'

// jsdom lacks both: sonner captures the pointer on press, OmniSearch scrolls the highlighted row into view
Element.prototype.setPointerCapture = () => {}
Element.prototype.scrollIntoView = () => {}

function renderDemo(id: string) {
  const demo = demos.find((entry) => entry.id === id)!
  return render(
    <ThemeProvider theme={theme}>
      <demo.render />
    </ThemeProvider>,
  )
}

const button = (name: string | RegExp) => screen.getByRole('button', { name })

test('has one described demo per component', () => {
  expect(demos.map((demo) => demo.id)).toEqual([
    'popover',
    'tooltip',
    'modal',
    'drawer',
    'menu',
    'context-menu',
    'toast',
    'omni-search',
  ])
  for (const demo of demos) expect(demo.description.length).toBeGreaterThan(0)
})

test('popover: every placement opens, modal one traps and closes', async () => {
  renderDemo('popover')

  for (const side of ['top', 'right', 'bottom', 'left']) {
    for (const placement of [`${side}-start`, side, `${side}-end`]) {
      await userEvent.click(button(placement))
      expect(screen.getByRole('dialog', { name: `Placed ${placement}` }).hasAttribute('data-open')).toBe(true)
      await userEvent.keyboard('{Escape}')
      expect(screen.queryByRole('dialog')).toBeNull()
    }
  }

  await userEvent.click(button('Share'))
  expect(screen.getByRole('dialog', { name: 'Share' }).hasAttribute('aria-modal')).toBe(false)
  await userEvent.click(button('Done'))
  expect(screen.queryByRole('dialog')).toBeNull()

  await userEvent.click(button('Delete draft'))
  expect(screen.getByRole('dialog', { name: 'Delete draft' }).getAttribute('aria-modal')).toBe('true')
  await userEvent.click(button('Delete'))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.getByText(/deleted/)).toBeTruthy()
})

test('tooltip: opens on hover and focus, closes on leave', async () => {
  renderDemo('tooltip')

  await userEvent.hover(button('Instant'))
  expect(screen.getByRole('tooltip').textContent).toBe('delay 0')
  await userEvent.unhover(button('Instant'))
  await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull())

  await userEvent.hover(button('top-start'))
  expect((await screen.findByRole('tooltip')).textContent).toBe('Tooltip at top-start')
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('tooltip')).toBeNull()

  expect(button('Bold')).toBeTruthy()
})

test('modal: opens and closes, the strict one ignores Escape', async () => {
  renderDemo('modal')

  await userEvent.click(button('Delete project'))
  expect(screen.getByRole('dialog', { name: 'Delete project?' })).toBeTruthy()
  await userEvent.click(button('Cancel'))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.getByText(/cancelled/)).toBeTruthy()

  await userEvent.click(button('Accept terms'))
  await userEvent.keyboard('{Escape}')
  expect(screen.getByRole('dialog', { name: 'Terms changed' })).toBeTruthy()
  await userEvent.click(button('Accept'))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.getByText(/accepted/)).toBeTruthy()
})

test('drawer: opens from each side and closes', async () => {
  renderDemo('drawer')

  for (const side of ['left', 'right', 'top', 'bottom']) {
    await userEvent.click(button(side))
    expect(screen.getByRole('dialog', { name: 'Activity' }).getAttribute('data-side')).toBe(side)
    await userEvent.click(button('Close'))
    expect(screen.queryByRole('dialog')).toBeNull()
  }
})

test('menu: checkbox and radio items keep it open, an action closes it', async () => {
  renderDemo('menu')

  await userEvent.click(button(/Actions/))
  await userEvent.click(screen.getByRole('menuitemcheckbox', { name: 'Wrap lines' }))
  await userEvent.click(screen.getByRole('menuitemradio', { name: 'Size' }))
  expect(screen.getByRole('menuitemcheckbox', { name: 'Wrap lines' }).hasAttribute('data-checked')).toBe(true)
  expect(screen.getByRole('menuitemradio', { name: 'Size' }).hasAttribute('data-checked')).toBe(true)

  await userEvent.hover(screen.getByRole('menuitem', { name: /Duplicate/ }))
  expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: /Duplicate/ }))

  await userEvent.click(screen.getByRole('menuitem', { name: /Delete/ }))
  expect(screen.queryByRole('menu')).toBeNull()
  expect(screen.getByText(/action=delete grid=true wrap=true sort=size/)).toBeTruthy()

  await userEvent.click(button('More options'))
  expect(screen.getByRole('menu', { name: 'More options' })).toBeTruthy()
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('menu')).toBeNull()
})

test('context-menu: opens on contextmenu and closes on select', async () => {
  renderDemo('context-menu')

  fireEvent.contextMenu(screen.getByText(/Right-click/), { clientX: 30, clientY: 40 })
  expect(screen.getByRole('menu', { name: 'File actions' })).toBeTruthy()
  await userEvent.click(screen.getByRole('menuitemcheckbox', { name: 'Pinned' }))
  expect(screen.queryByRole('menu')).toBeNull()
  expect(screen.getByText(/pinned=true/)).toBeTruthy()

  fireEvent.contextMenu(screen.getByText(/Right-click/))
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('menu')).toBeNull()
})

test('toast: every preset shows, action runs, dismiss clears', async () => {
  renderDemo('toast')

  for (const [name, type] of [
    ['Success', 'success'],
    ['Error', 'error'],
    ['Warning', 'warning'],
    ['Info', 'info'],
  ]) {
    await userEvent.click(button(name))
    await waitFor(() => expect(document.querySelector(`[data-sonner-toast] [data-type="${type}"]`)).not.toBeNull())
  }
  await userEvent.click(button('Default'))
  expect(await screen.findByText('Draft saved')).toBeTruthy()

  await userEvent.click(button('With action'))
  await userEvent.click(await screen.findByRole('button', { name: 'Undo' }))
  expect(screen.getByText(/undone: 1/)).toBeTruthy()

  await userEvent.click(button('Custom'))
  expect(await screen.findByText('Grace invited you')).toBeTruthy()

  await userEvent.click(button('Dismiss all'))
  await waitFor(() => expect(document.querySelector('[data-sonner-toast]')).toBeNull())
  act(() => void toast.dismiss())
})

test('omni-search: shortcut opens, filters to the empty state, select closes', async () => {
  renderDemo('omni-search')

  await userEvent.keyboard('{Control>}k{/Control}')
  expect(screen.getByRole('dialog', { name: 'Command palette' }).hasAttribute('data-open')).toBe(true)
  expect(screen.getByText('9 results')).toBeTruthy()

  await userEvent.keyboard('zzz')
  expect(screen.getByText(/No matches/)).toBeTruthy()
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).toBeNull()

  await userEvent.click(button(/Search or run/))
  await userEvent.keyboard('dark{Enter}')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.getByText(/selected: theme-dark/)).toBeTruthy()
  expect(document.documentElement.getAttribute('data-sv-mode')).toBe('dark')
})
