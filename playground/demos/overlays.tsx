import {
  Button,
  ContextMenu,
  Div,
  Drawer,
  type DrawerSide,
  Menu,
  Modal,
  OmniSearch,
  type OmniSearchGroupType,
  Popover,
  type PopoverPopupProps,
  Toast,
  Toaster,
  Tooltip,
  toast,
  useThemeMode,
} from '@salvon/ui'
import { type ReactNode, useState } from 'react'
import { Output, Row, Stack } from '../ui'
import type { DemoEntry } from './types'

type Placement = NonNullable<PopoverPopupProps['placement']>

const paths = {
  close: 'M4 4l8 8M12 4l-8 8',
  search: 'M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10zM11 11l3 3',
  link: 'M7 9a3 3 0 0 0 4 0l2-2a3 3 0 0 0-4-4L8 4M9 7a3 3 0 0 0-4 0L3 9a3 3 0 0 0 4 4l1-1',
  page: 'M4 2h5l3 3v9H4zM9 2v3h3',
  bolt: 'M9 2L4 9h4l-1 5 5-7H8z',
  sun: 'M8 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M3 3l1 1M12 12l1 1M3 13l1-1M12 4l1-1',
}

function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={paths[name]} />
    </svg>
  )
}

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Stack ex={{ gap: 8 }}>
      <Div ex={(t) => ({ fontSize: t.vars.font.sm, fontWeight: 600, color: t.vars.color.textMuted })}>{label}</Div>
      {children}
    </Stack>
  )
}

// [placement, grid column, grid row]: triggers sit on the edge of a 5x5 grid where their popup opens
const ring: [Placement, number, number][] = [
  ['top-start', 2, 1],
  ['top', 3, 1],
  ['top-end', 4, 1],
  ['left-start', 1, 2],
  ['left', 1, 3],
  ['left-end', 1, 4],
  ['right-start', 5, 2],
  ['right', 5, 3],
  ['right-end', 5, 4],
  ['bottom-start', 2, 5],
  ['bottom', 3, 5],
  ['bottom-end', 4, 5],
]

function PlacementRing({ children }: { children: (placement: Placement) => ReactNode }) {
  return (
    <Div
      ex={(t) => ({
        display: 'grid',
        gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
        gap: t.vars.space[2],
        maxWidth: 520,
      })}
    >
      {ring.map(([placement, column, row]) => (
        <Div key={placement} ex={{ display: 'grid', gridColumn: column, gridRow: row }}>
          {children(placement)}
        </Div>
      ))}
    </Div>
  )
}

function PopoverDemo() {
  const [deleted, setDeleted] = useState(false)

  return (
    <Stack ex={{ gap: 24 }}>
      <Section label="Placements">
        <PlacementRing>
          {(placement) => (
            <Popover.Root>
              <Popover.Trigger data-size="sm">{placement}</Popover.Trigger>
              <Popover.Popup placement={placement} aria-label={`Placed ${placement}`}>
                Opens at <b>{placement}</b>, flips when there is no room.
              </Popover.Popup>
            </Popover.Root>
          )}
        </PlacementRing>
      </Section>

      <Section label="Non-modal vs modal">
        <Row>
          <Popover.Root>
            <Popover.Trigger>Share</Popover.Trigger>
            <Popover.Popup placement="bottom-start" aria-label="Share">
              <Stack>
                <Div ex={{ fontWeight: 600 }}>Share this page</Div>
                <Div ex={(t) => ({ color: t.vars.color.textMuted })}>
                  Non-modal: the page stays interactive and tabbing past the last control closes it.
                </Div>
                <Row ex={{ justifyContent: 'flex-end' }}>
                  <Popover.Close data-size="sm" onClick={() => toast.success('Link copied')}>
                    <Icon name="link" />
                    Copy link
                  </Popover.Close>
                  <Popover.Close data-size="sm" data-variant="primary">
                    Done
                  </Popover.Close>
                </Row>
              </Stack>
            </Popover.Popup>
          </Popover.Root>

          <Popover.Root modal>
            <Popover.Trigger disabled={deleted}>Delete draft</Popover.Trigger>
            <Popover.Popup placement="bottom-start" aria-label="Delete draft">
              <Stack>
                <Div ex={{ fontWeight: 600 }}>Delete this draft?</Div>
                <Div ex={(t) => ({ color: t.vars.color.textMuted })}>
                  Modal: focus is trapped here until you answer or press Escape.
                </Div>
                <Row ex={{ justifyContent: 'flex-end' }}>
                  <Popover.Close data-size="sm">Cancel</Popover.Close>
                  <Popover.Close data-size="sm" data-variant="danger" onClick={() => setDeleted(true)}>
                    Delete
                  </Popover.Close>
                </Row>
              </Stack>
            </Popover.Popup>
          </Popover.Root>

          <Output label="draft">{deleted ? 'deleted' : 'kept'}</Output>
        </Row>
      </Section>
    </Stack>
  )
}

const formatting = [
  { label: 'Bold', glyph: 'B', keys: '⌘B', ex: { fontWeight: 700 } },
  { label: 'Italic', glyph: 'I', keys: '⌘I', ex: { fontStyle: 'italic', fontFamily: 'serif' } },
  { label: 'Underline', glyph: 'U', keys: '⌘U', ex: { textDecoration: 'underline' } },
]

function TooltipDemo() {
  return (
    <Stack ex={{ gap: 24 }}>
      <Section label="Placements (hover or focus)">
        <PlacementRing>
          {(placement) => (
            <Tooltip.Root>
              <Tooltip.Trigger data-size="sm">{placement}</Tooltip.Trigger>
              <Tooltip.Popup placement={placement}>Tooltip at {placement}</Tooltip.Popup>
            </Tooltip.Root>
          )}
        </PlacementRing>
      </Section>

      <Section label="Icon-only controls">
        <Row ex={{ gap: 4 }}>
          {formatting.map(({ label, glyph, keys, ex }) => (
            <Tooltip.Root key={label}>
              <Tooltip.Trigger data-variant="icon" aria-label={label}>
                <Div as="span" aria-hidden ex={ex}>
                  {glyph}
                </Div>
              </Tooltip.Trigger>
              <Tooltip.Popup placement="bottom">
                {label} · {keys}
              </Tooltip.Popup>
            </Tooltip.Root>
          ))}
          <Tooltip.Root>
            <Tooltip.Trigger data-variant="icon" aria-label="Insert link">
              <Icon name="link" />
            </Tooltip.Trigger>
            <Tooltip.Popup placement="bottom">Insert link</Tooltip.Popup>
          </Tooltip.Root>
        </Row>
      </Section>

      <Section label="Delay">
        <Row>
          <Tooltip.Root delay={0}>
            <Tooltip.Trigger>Instant</Tooltip.Trigger>
            <Tooltip.Popup>delay 0</Tooltip.Popup>
          </Tooltip.Root>
          <Tooltip.Root>
            <Tooltip.Trigger>Theme default</Tooltip.Trigger>
            <Tooltip.Popup>delay 400 ms, set in the theme</Tooltip.Popup>
          </Tooltip.Root>
          <Tooltip.Root delay={1000}>
            <Tooltip.Trigger>Patient</Tooltip.Trigger>
            <Tooltip.Popup>delay 1000 ms</Tooltip.Popup>
          </Tooltip.Root>
        </Row>
      </Section>
    </Stack>
  )
}

function ModalDemo() {
  const [result, setResult] = useState('none')

  return (
    <Row>
      <Modal.Root>
        <Modal.Trigger>Delete project</Modal.Trigger>
        <Modal.Backdrop />
        <Modal.Popup>
          <Modal.Title>Delete project?</Modal.Title>
          <Modal.Description>
            All 14 tasks and their attachments will be removed. Escape or a click outside cancels.
          </Modal.Description>
          <Row ex={(t) => ({ justifyContent: 'flex-end', marginTop: t.vars.space[5] })}>
            <Modal.Close onClick={() => setResult('cancelled')}>Cancel</Modal.Close>
            <Modal.Close data-variant="danger" onClick={() => setResult('deleted')}>
              Delete
            </Modal.Close>
          </Row>
        </Modal.Popup>
      </Modal.Root>

      <Modal.Root>
        <Modal.Trigger>Accept terms</Modal.Trigger>
        <Modal.Backdrop />
        <Modal.Popup closeOnEscape={false} closeOnBackdropPress={false}>
          <Modal.Title>Terms changed</Modal.Title>
          <Modal.Description>
            This one needs an explicit answer: Escape and backdrop presses are turned off on the popup.
          </Modal.Description>
          <Row ex={(t) => ({ justifyContent: 'flex-end', marginTop: t.vars.space[5] })}>
            <Modal.Close onClick={() => setResult('declined')}>Decline</Modal.Close>
            <Modal.Close data-variant="primary" onClick={() => setResult('accepted')}>
              Accept
            </Modal.Close>
          </Row>
        </Modal.Popup>
      </Modal.Root>

      <Output label="last answer">{result}</Output>
    </Row>
  )
}

const sides: DrawerSide[] = ['left', 'right', 'top', 'bottom']

const activity = ['Ada renamed the project', 'Linus closed 3 tasks', 'Grace invited 2 people']

function DrawerDemo() {
  return (
    <Row>
      {sides.map((side) => (
        <Drawer.Root key={side}>
          <Drawer.Trigger>{side}</Drawer.Trigger>
          <Drawer.Backdrop />
          <Drawer.Popup side={side}>
            <Row ex={{ justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'nowrap' }}>
              <div>
                <Drawer.Title>Activity</Drawer.Title>
                <Drawer.Description>Slides in from the {side} edge.</Drawer.Description>
              </div>
              <Drawer.Close data-variant="icon" aria-label="Close">
                <Icon name="close" />
              </Drawer.Close>
            </Row>
            <Div as="ul" ex={{ display: 'grid', gap: 8, margin: 0, padding: 0, listStyle: 'none' }}>
              {activity.map((entry) => (
                <Div
                  as="li"
                  key={entry}
                  ex={(t) => ({
                    padding: t.vars.space[3],
                    borderRadius: t.vars.radius.md,
                    background: t.vars.color.surfaceAlt,
                  })}
                >
                  {entry}
                </Div>
              ))}
            </Div>
          </Drawer.Popup>
        </Drawer.Root>
      ))}
    </Row>
  )
}

const stay = (event: { preventDefault: () => void }) => event.preventDefault()

function MenuDemo() {
  const [action, setAction] = useState('none')
  const [grid, setGrid] = useState(true)
  const [wrap, setWrap] = useState(false)
  const [sort, setSort] = useState('name')

  return (
    <Row>
      <Menu.Root>
        <Menu.Trigger>
          Actions
          <span aria-hidden>▾</span>
        </Menu.Trigger>
        <Menu.Popup aria-label="Actions">
          <Menu.Item onSelect={() => setAction('edit')}>
            Edit<span data-hint>E</span>
          </Menu.Item>
          <Menu.Item onSelect={() => setAction('duplicate')}>
            Duplicate<span data-hint>⌘D</span>
          </Menu.Item>
          <Menu.Item disabled>Archive</Menu.Item>
          <Menu.Separator />
          <Menu.Group>
            <Menu.GroupLabel>View</Menu.GroupLabel>
            <Menu.CheckboxItem checked={grid} onCheckedChange={setGrid} onSelect={stay}>
              Show grid
            </Menu.CheckboxItem>
            <Menu.CheckboxItem checked={wrap} onCheckedChange={setWrap} onSelect={stay}>
              Wrap lines
            </Menu.CheckboxItem>
          </Menu.Group>
          <Menu.Separator />
          <Menu.RadioGroup value={sort} onValueChange={setSort}>
            <Menu.GroupLabel>Sort by</Menu.GroupLabel>
            <Menu.RadioItem value="name" onSelect={stay}>
              Name
            </Menu.RadioItem>
            <Menu.RadioItem value="date" onSelect={stay}>
              Date modified
            </Menu.RadioItem>
            <Menu.RadioItem value="size" onSelect={stay}>
              Size
            </Menu.RadioItem>
          </Menu.RadioGroup>
          <Menu.Separator />
          <Menu.Item data-variant="danger" onSelect={() => setAction('delete')}>
            Delete<span data-hint>⌫</span>
          </Menu.Item>
        </Menu.Popup>
      </Menu.Root>

      <Menu.Root>
        <Menu.Trigger data-variant="icon" aria-label="More options">
          <span aria-hidden>⋯</span>
        </Menu.Trigger>
        <Menu.Popup aria-label="More options" placement="bottom-end">
          <Menu.Item onSelect={() => setAction('rename')}>Rename</Menu.Item>
          <Menu.Item onSelect={() => setAction('move')}>Move to…</Menu.Item>
        </Menu.Popup>
      </Menu.Root>

      <Output label="state">
        action={action} grid={String(grid)} wrap={String(wrap)} sort={sort}
      </Output>
    </Row>
  )
}

function ContextMenuDemo() {
  const [action, setAction] = useState('none')
  const [pinned, setPinned] = useState(false)
  const [label, setLabel] = useState('none')

  return (
    <Stack>
      <ContextMenu.Root>
        <ContextMenu.Trigger>Right-click or long-press anywhere in this area</ContextMenu.Trigger>
        <ContextMenu.Popup aria-label="File actions">
          <ContextMenu.Item onSelect={() => setAction('open')}>Open</ContextMenu.Item>
          <ContextMenu.Item onSelect={() => setAction('copy')}>
            Copy<span data-hint>⌘C</span>
          </ContextMenu.Item>
          <ContextMenu.Item disabled>
            Paste<span data-hint>⌘V</span>
          </ContextMenu.Item>
          <ContextMenu.Separator />
          <ContextMenu.CheckboxItem checked={pinned} onCheckedChange={setPinned}>
            Pinned
          </ContextMenu.CheckboxItem>
          <ContextMenu.RadioGroup value={label} onValueChange={setLabel}>
            <ContextMenu.GroupLabel>Label</ContextMenu.GroupLabel>
            <ContextMenu.RadioItem value="none">None</ContextMenu.RadioItem>
            <ContextMenu.RadioItem value="work">Work</ContextMenu.RadioItem>
            <ContextMenu.RadioItem value="personal">Personal</ContextMenu.RadioItem>
          </ContextMenu.RadioGroup>
          <ContextMenu.Separator />
          <ContextMenu.Item data-variant="danger" onSelect={() => setAction('delete')}>
            Delete
          </ContextMenu.Item>
        </ContextMenu.Popup>
      </ContextMenu.Root>
      <Output label="state">
        action={action} pinned={String(pinned)} label={label}
      </Output>
    </Stack>
  )
}

function ToastDemo() {
  const [undone, setUndone] = useState(0)

  return (
    <Stack>
      <Toaster />
      <Row>
        <Button onClick={() => toast('Draft saved')}>Default</Button>
        <Button onClick={() => toast.success('Profile updated', 'Your changes are live.')}>Success</Button>
        <Button onClick={() => toast.error('Upload failed', 'The file is larger than 10 MB.')}>Error</Button>
        <Button onClick={() => toast.warning('Storage almost full', '92% of 5 GB used.')}>Warning</Button>
        <Button onClick={() => toast.info('Update available', 'Version 2.4 is ready to install.')}>Info</Button>
        <Button
          onClick={() =>
            toast.info('Message archived', undefined, {
              duration: 8000,
              action: { label: 'Undo', onClick: () => setUndone((count) => count + 1) },
            })
          }
        >
          With action
        </Button>
        <Button
          onClick={() =>
            toast.custom((id) => (
              <Toast.Root toastId={id} duration={Infinity}>
                <Toast.Icon>GH</Toast.Icon>
                <Toast.Title>Grace invited you</Toast.Title>
                <Toast.Description>Composed from Toast parts, stays until answered.</Toast.Description>
                <Toast.Action onClick={() => toast.success('Invitation accepted')}>Accept</Toast.Action>
                <Toast.Close aria-label="Decline" />
              </Toast.Root>
            ))
          }
        >
          Custom
        </Button>
        <Button onClick={() => toast.dismiss()}>Dismiss all</Button>
      </Row>
      <Output label="undone">{undone}</Output>
    </Stack>
  )
}

const mac = typeof navigator !== 'undefined' && /mac|iphone|ipad/i.test(navigator.userAgent)

function OmniSearchDemo() {
  const { modes, setMode } = useThemeMode()
  const [selected, setSelected] = useState('none')

  const pick = (key: string, run?: () => void) => () => {
    setSelected(key)
    run?.()
  }

  const groups: OmniSearchGroupType[] = [
    {
      key: 'pages',
      label: 'Pages',
      items: [
        { key: 'dashboard', searchName: 'Dashboard', icon: <Icon name="page" />, shortcut: 'G → D' },
        { key: 'projects', searchName: 'Projects', icon: <Icon name="page" />, shortcut: 'G → P' },
        { key: 'settings', searchName: 'Settings', icon: <Icon name="page" />, shortcut: 'G → S' },
      ].map((item) => ({ ...item, onSelect: pick(item.key) })),
    },
    {
      key: 'actions',
      label: 'Actions',
      items: [
        { key: 'new-task', searchName: 'New task', icon: <Icon name="bolt" />, shortcut: 'N' },
        { key: 'invite', searchName: 'Invite people', icon: <Icon name="bolt" /> },
        { key: 'copy-link', searchName: 'Copy link to this page', icon: <Icon name="link" /> },
      ].map((item) => ({ ...item, onSelect: pick(item.key) })),
    },
    {
      key: 'theme',
      label: 'Theme',
      items: modes.map((mode) => ({
        key: `theme-${mode}`,
        searchName: `Theme ${mode}`,
        label: `Switch to ${mode}`,
        icon: <Icon name="sun" />,
        onSelect: pick(`theme-${mode}`, () => setMode(mode)),
      })),
    },
  ]

  return (
    <Row>
      <OmniSearch.Root groups={groups}>
        <OmniSearch.Trigger>
          <Div as="span" ex={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Icon name="search" />
            Search or run a command…
          </Div>
          <OmniSearch.Kbd>{mac ? '⌘K' : 'Ctrl K'}</OmniSearch.Kbd>
        </OmniSearch.Trigger>
        <OmniSearch.Backdrop />
        <OmniSearch.Popup aria-label="Command palette">
          <Row ex={{ gap: 0, flexWrap: 'nowrap' }}>
            <OmniSearch.Input placeholder="Search pages and commands…" aria-label="Search" />
            <OmniSearch.Close aria-label="Close">Esc</OmniSearch.Close>
          </Row>
          <OmniSearch.List aria-label="Results" />
          <OmniSearch.Empty>No matches. Try “task”, “theme” or “settings”.</OmniSearch.Empty>
          <OmniSearch.Footer>
            {(props, state) => (
              <div {...props}>
                <span>
                  {state.count} {state.count === 1 ? 'result' : 'results'}
                </span>
                <Div as="span" ex={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <OmniSearch.Kbd>↑</OmniSearch.Kbd>
                  <OmniSearch.Kbd>↓</OmniSearch.Kbd>
                  navigate
                  <OmniSearch.Kbd>↵</OmniSearch.Kbd>
                  select
                </Div>
              </div>
            )}
          </OmniSearch.Footer>
        </OmniSearch.Popup>
      </OmniSearch.Root>
      <Output label="selected">{selected}</Output>
    </Row>
  )
}

export const demos: DemoEntry[] = [
  {
    id: 'popover',
    title: 'Popover',
    description: 'Anchored dialog in twelve placements, non-modal by default or focus-trapping with modal.',
    render: PopoverDemo,
  },
  {
    id: 'tooltip',
    title: 'Tooltip',
    description: 'Hint on hover or keyboard focus with the same placements and a configurable delay.',
    render: TooltipDemo,
  },
  {
    id: 'modal',
    title: 'Modal',
    description: 'Centered dialog with backdrop, focus trap, scroll lock and per-popup dismissal rules.',
    render: ModalDemo,
  },
  {
    id: 'drawer',
    title: 'Drawer',
    description: 'Modal panel pinned to any of the four viewport edges.',
    render: DrawerDemo,
  },
  {
    id: 'menu',
    title: 'Menu',
    description: 'Action menu with groups, separators, checkbox and radio items, typeahead and arrow keys.',
    render: MenuDemo,
  },
  {
    id: 'context-menu',
    title: 'ContextMenu',
    description: 'The same menu parts opened at the pointer by right-click or touch long-press.',
    render: ContextMenuDemo,
  },
  {
    id: 'toast',
    title: 'Toast',
    description: 'Imperative notifications with typed presets, actions, hover-pausing timers and custom composition.',
    render: ToastDemo,
  },
  {
    id: 'omni-search',
    title: 'OmniSearch',
    description: 'Command palette on Cmd/Ctrl+K with grouped results, shortcuts, an empty state and a footer.',
    render: OmniSearchDemo,
  },
]
