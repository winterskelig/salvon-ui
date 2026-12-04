import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { ThemeProvider, createTheme } from '../../system'
import { OmniSearch, type OmniSearchGroupType, type OmniSearchRootProps } from '.'

const scrollIntoView = vi.fn()
Element.prototype.scrollIntoView = scrollIntoView

const onSelect = vi.fn()
const stay = vi.fn(() => false)
const renders = vi.fn()

function Custom() {
  renders()
  return <i>Custom row</i>
}

const groups: OmniSearchGroupType[] = [
  {
    key: 'pages',
    label: 'Pages',
    items: [
      { key: 'home', searchName: 'Home', shortcut: 'G → H', onSelect },
      { key: 'settings', searchName: 'Settings', label: 'Preferences', onSelect: stay },
    ],
  },
  {
    key: 'actions',
    label: 'Actions',
    items: [
      { key: 'logout', searchName: 'Log out' },
      { key: 'custom', searchName: 'Custom', render: Custom },
    ],
  },
]

function Example(props: OmniSearchRootProps) {
  return (
    <OmniSearch.Root groups={groups} {...props}>
      <OmniSearch.Trigger>Search</OmniSearch.Trigger>
      <OmniSearch.Backdrop data-testid="backdrop" />
      <OmniSearch.Popup aria-label="Search">
        <OmniSearch.Input placeholder="Search..." />
        <OmniSearch.Close>Esc</OmniSearch.Close>
        <OmniSearch.Loading>Loading</OmniSearch.Loading>
        <OmniSearch.List aria-label="Results" />
        <OmniSearch.Empty>Nothing found</OmniSearch.Empty>
        <OmniSearch.Footer>{(p, state) => <div {...p}>{state.count} results</div>}</OmniSearch.Footer>
      </OmniSearch.Popup>
    </OmniSearch.Root>
  )
}

const names = () => screen.getAllByRole('option').map((option) => option.textContent)
const highlighted = () => screen.getAllByRole('option').filter((option) => option.hasAttribute('data-highlighted'))

beforeEach(() => vi.clearAllMocks())

test('shortcut opens a modal dialog with combobox wiring, Escape closes and restores focus', async () => {
  render(<Example />)
  const trigger = screen.getByRole('button', { name: 'Search' })
  trigger.focus()

  expect(screen.queryByRole('dialog')).toBeNull()
  await userEvent.keyboard('{Control>}k{/Control}')
  const popup = screen.getByRole('dialog', { name: 'Search' })
  const input = screen.getByRole('combobox')
  const list = screen.getByRole('listbox')

  expect(popup.parentElement).toBe(document.body)
  expect(popup.getAttribute('aria-modal')).toBe('true')
  expect(popup.hasAttribute('data-open')).toBe(true)
  expect(document.activeElement).toBe(input)
  expect(input.getAttribute('aria-controls')).toBe(list.id)
  expect(input.getAttribute('aria-activedescendant')).toBe(screen.getAllByRole('option')[0].id)
  expect(trigger.getAttribute('aria-expanded')).toBe('true')
  expect(document.body.style.overflow).toBe('hidden')

  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.queryByTestId('backdrop')).toBeNull()
  expect(document.activeElement).toBe(trigger)
  expect(document.body.style.overflow).toBe('')
})

test('shortcut is configurable and can be turned off', async () => {
  const { rerender } = render(<Example shortcut="mod+shift+p" />)

  await userEvent.keyboard('{Meta>}k{/Meta}')
  expect(screen.queryByRole('dialog')).toBeNull()
  await userEvent.keyboard('{Meta>}{Shift>}P{/Shift}{/Meta}')
  expect(screen.queryByRole('dialog')).not.toBeNull()

  await userEvent.keyboard('{Escape}')
  rerender(<Example shortcut={false} />)
  await userEvent.keyboard('{Meta>}{Shift>}P{/Shift}{/Meta}')
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('renders groups, filters by searchName, applies limit and shows the empty state', async () => {
  const { rerender } = render(<Example defaultOpen />)

  expect(names()).toEqual(['HomeGH', 'Preferences', 'Log out', 'Custom row'])
  expect(screen.getByRole('group', { name: 'Pages' }).contains(screen.getByRole('option', { name: /Home/ }))).toBe(true)
  expect(screen.getByRole('option', { name: /Home/ }).querySelectorAll('kbd')).toHaveLength(2)
  expect(screen.queryByText('Nothing found')).toBeNull()
  expect(screen.getByText('4 results')).not.toBeNull()

  await userEvent.keyboard(' SET ')
  expect(names()).toEqual(['Preferences'])
  expect(screen.queryByRole('group', { name: 'Actions' })).toBeNull()
  expect(screen.getByText('1 results')).not.toBeNull()

  await userEvent.keyboard('zzz')
  expect(screen.queryByRole('option')).toBeNull()
  expect(screen.getByText('Nothing found')).not.toBeNull()
  expect(screen.getByRole('combobox').hasAttribute('aria-activedescendant')).toBe(false)

  await userEvent.clear(screen.getByRole('combobox'))
  rerender(<Example defaultOpen limit={3} loading />)
  expect(names()).toEqual(['HomeGH', 'Preferences', 'Log out'])
  expect(screen.getByText('Loading')).not.toBeNull()
  expect(screen.getByRole('listbox').getAttribute('aria-busy')).toBe('true')
})

test('arrow keys move the highlight with wrap, Home/End jump, typing resets it', async () => {
  render(<Example defaultOpen />)
  const input = screen.getByRole('combobox')
  const options = screen.getAllByRole('option')

  expect(highlighted()).toEqual([options[0]])

  await userEvent.keyboard('{ArrowDown}')
  expect(highlighted()).toEqual([options[1]])
  expect(options[1].getAttribute('aria-selected')).toBe('true')
  expect(input.getAttribute('aria-activedescendant')).toBe(options[1].id)
  expect(scrollIntoView.mock.contexts.at(-1)).toBe(options[1])

  await userEvent.keyboard('{ArrowUp}{ArrowUp}')
  expect(highlighted()).toEqual([options[3]])
  await userEvent.keyboard('{ArrowDown}')
  expect(highlighted()).toEqual([options[0]])
  await userEvent.keyboard('{End}')
  expect(highlighted()).toEqual([options[3]])
  await userEvent.keyboard('{Home}')
  expect(highlighted()).toEqual([options[0]])

  await userEvent.keyboard('{End}o')
  expect(names()).toEqual(['HomeGH', 'Log out', 'Custom row'])
  expect(highlighted()).toEqual([screen.getAllByRole('option')[0]])
})

test('Enter and click run onSelect and close, returning false keeps it open', async () => {
  const onOpenChange = vi.fn()
  render(<Example defaultOpen onOpenChange={onOpenChange} />)

  await userEvent.keyboard('{ArrowDown}{Enter}')
  expect(stay).toHaveBeenCalledTimes(1)
  expect(screen.queryByRole('dialog')).not.toBeNull()

  await userEvent.keyboard('{Home}{Enter}')
  expect(onSelect).toHaveBeenCalledTimes(1)
  expect(screen.queryByRole('dialog')).toBeNull()

  await userEvent.click(screen.getByRole('button', { name: 'Search' }))
  await userEvent.hover(screen.getByRole('option', { name: 'Log out' }))
  expect(highlighted()).toEqual([screen.getByRole('option', { name: 'Log out' })])

  await userEvent.click(screen.getByRole('option', { name: 'Log out' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(onOpenChange.mock.calls).toEqual([[false], [true], [false]])
})

test('closes on backdrop press and Close, reopening resets the query', async () => {
  render(<Example />)
  const trigger = screen.getByRole('button', { name: 'Search' })

  await userEvent.click(trigger)
  await userEvent.keyboard('home')
  await userEvent.click(screen.getByRole('listbox'))
  expect(screen.queryByRole('dialog')).not.toBeNull()

  await userEvent.click(screen.getByTestId('backdrop'))
  expect(screen.queryByRole('dialog')).toBeNull()

  await userEvent.click(trigger)
  expect((screen.getByRole('combobox') as HTMLInputElement).value).toBe('')
  expect(screen.getAllByRole('option')).toHaveLength(4)

  await userEvent.click(screen.getByRole('button', { name: 'Esc' }))
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('a highlight move re-renders only the rows whose highlight changed', async () => {
  render(<Example defaultOpen />)
  renders.mockClear()

  await userEvent.keyboard('{ArrowDown}{ArrowDown}')
  expect(renders).not.toHaveBeenCalled()

  await userEvent.keyboard('{ArrowDown}')
  expect(renders).toHaveBeenCalledTimes(1)
})

test('controlled query with disableFilter leaves filtering to the consumer', async () => {
  const onQueryChange = vi.fn()

  function Remote() {
    const [query, setQuery] = useState('')
    return (
      <OmniSearch.Root
        items={groups[0].items}
        query={query}
        onQueryChange={(next) => {
          onQueryChange(next)
          setQuery(next)
        }}
        disableFilter
      >
        <OmniSearch.Input />
        <OmniSearch.List aria-label="Results" />
      </OmniSearch.Root>
    )
  }
  render(<Remote />)

  await userEvent.type(screen.getByRole('combobox'), 'zz')
  expect(onQueryChange.mock.calls).toEqual([['z'], ['zz']])
  expect(screen.getAllByRole('option')).toHaveLength(2)
  expect(screen.queryByRole('group')).toBeNull()
})

test('callable children hand-compose the list and swap the row element', async () => {
  const onOpenChange = vi.fn()
  render(
    <OmniSearch.Root groups={groups} onOpenChange={onOpenChange}>
      <OmniSearch.Input />
      <OmniSearch.List>
        {(props, state) => (
          <ul {...props}>
            {state.groups.flatMap((group) =>
              group.items.map((item) => (
                <OmniSearch.Item key={item.key} item={item}>
                  {(p, s) => (
                    <li {...p}>
                      {item.searchName}
                      {s.highlighted && ' ↵'}
                    </li>
                  )}
                </OmniSearch.Item>
              )),
            )}
          </ul>
        )}
      </OmniSearch.List>
    </OmniSearch.Root>,
  )

  expect(screen.getByRole('listbox').tagName).toBe('UL')
  expect(names()).toEqual(['Home ↵', 'Settings', 'Log out', 'Custom'])

  await userEvent.type(screen.getByRole('combobox'), '{ArrowDown}{ArrowDown}{Enter}')
  expect(names()).toEqual(['Home', 'Settings', 'Log out ↵', 'Custom'])
  expect(onOpenChange).toHaveBeenCalledWith(false)
})

test('theme supplies default props and slot styles', () => {
  const theme = createTheme({
    components: {
      OmniSearch: {
        defaultProps: { defaultOpen: true, limit: 1 },
        styles: { item: (_, state) => ({ padding: state.highlighted ? 8 : 4 }) },
      },
    },
  })
  render(
    <ThemeProvider theme={theme}>
      <Example />
    </ThemeProvider>,
  )
  const options = screen.getAllByRole('option')

  expect(options).toHaveLength(1)
  expect(getComputedStyle(options[0]).padding).toBe('8px')
  expect(getComputedStyle(screen.getByTestId('backdrop')).position).toBe('fixed')
})
