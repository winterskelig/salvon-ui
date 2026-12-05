import {
  Accordion,
  Avatar,
  Button,
  Card,
  Checkbox,
  Chip,
  Div,
  Meter,
  Progress,
  Table,
  Tabs,
  type TableRowValue,
  type TableSort,
  useTable,
} from '@salvon/ui'
import { type ReactNode, useEffect, useState } from 'react'
import { Output, Row, Stack } from '../ui'
import type { DemoEntry } from './types'

function Caption({ children }: { children: ReactNode }) {
  return (
    <Div ex={(t) => ({ fontSize: t.vars.font.sm, fontWeight: 600, color: t.vars.color.textMuted })}>{children}</Div>
  )
}

function Columns({ min = 260, children }: { min?: number; children: ReactNode }) {
  return (
    <Div
      ex={(t) => ({
        display: 'grid',
        gridTemplateColumns: `repeat(auto-fit, minmax(min(${min}px, 100%), 1fr))`,
        gap: t.vars.space[5],
        alignItems: 'start',
      })}
    >
      {children}
    </Div>
  )
}

const portrait = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#c7d2fe"/><circle cx="20" cy="15" r="7" fill="#4338ca"/><path d="M6 40c0-8 6-13 14-13s14 5 14 13z" fill="#4338ca"/></svg>',
)}`

const people = [
  { name: 'Maya Lindqvist', initials: 'ML', src: portrait, note: 'Image' },
  { name: 'Jan Kowalski', initials: 'JK', src: undefined, note: 'Fallback' },
  { name: 'Aiko Tanaka', initials: 'AT', src: 'data:image/png;base64,broken', note: 'Broken image' },
]

function AvatarDemo() {
  return (
    <Row ex={(t) => ({ gap: t.vars.space[6], alignItems: 'flex-end' })}>
      {people.map((person) => (
        <Stack key={person.name} ex={(t) => ({ gap: t.vars.space[2] })}>
          <Row ex={(t) => ({ gap: t.vars.space[2] })}>
            {(['sm', 'md', 'lg'] as const).map((size) => (
              <Avatar.Root key={size} data-size={size} title={person.name}>
                {person.src && <Avatar.Image src={person.src} alt={person.name} />}
                <Avatar.Fallback>{person.initials}</Avatar.Fallback>
              </Avatar.Root>
            ))}
          </Row>
          <Caption>{person.note}</Caption>
        </Stack>
      ))}
    </Row>
  )
}

const elevations = [
  { elevation: 0, name: 'Flat', use: 'Sections that sit on the page.' },
  { elevation: 1, name: 'Raised', use: 'List items and tiles.' },
  { elevation: 2, name: 'Floating', use: 'Popovers and menus.' },
  { elevation: 3, name: 'Overlay', use: 'Modals and drawers.' },
]

function CardDemo() {
  return (
    <Columns min={180}>
      {elevations.map(({ elevation, name, use }) => (
        <Card.Root key={elevation} elevation={elevation}>
          <Card.Header>{name}</Card.Header>
          <Card.Content>{use}</Card.Content>
          <Card.Footer>elevation={elevation}</Card.Footer>
        </Card.Root>
      ))}
      <Card.Root blank>
        <Card.Header>Blank</Card.Header>
        <Card.Content>Structure only, no frame.</Card.Content>
        <Card.Footer>blank</Card.Footer>
      </Card.Root>
    </Columns>
  )
}

const allTags = ['react', 'headless', 'accessibility', 'theming', 'typescript']
const channels = ['Email', 'Push', 'SMS']

function ChipDemo() {
  const [tags, setTags] = useState(allTags)
  const [active, setActive] = useState(['Email'])

  return (
    <Columns>
      <Stack>
        <Caption>Removable (Backspace or Delete on a focused chip)</Caption>
        <Row ex={(t) => ({ gap: t.vars.space[2], minHeight: 24 })}>
          {tags.map((tag) => (
            <Chip.Root key={tag} onRemove={() => setTags(tags.filter((v) => v !== tag))}>
              <Chip.Label>{tag}</Chip.Label>
              <Chip.Remove aria-label={`Remove ${tag}`} />
            </Chip.Root>
          ))}
          {tags.length === 0 && (
            <Div as="span" ex={(t) => ({ fontSize: t.vars.font.sm, color: t.vars.color.textMuted })}>
              No tags left.
            </Div>
          )}
          {tags.length < allTags.length && <Button onClick={() => setTags(allTags)}>Restore</Button>}
        </Row>
      </Stack>

      <Stack>
        <Caption>Clickable (toggle filters)</Caption>
        <Row ex={(t) => ({ gap: t.vars.space[2] })}>
          {channels.map((channel) => {
            const pressed = active.includes(channel)
            return (
              <Chip.Root
                key={channel}
                aria-pressed={pressed}
                onClick={() => setActive(pressed ? active.filter((v) => v !== channel) : [...active, channel])}
              >
                <Chip.Label>{channel}</Chip.Label>
              </Chip.Root>
            )
          })}
          <Chip.Root disabled onClick={() => {}}>
            <Chip.Label>Fax</Chip.Label>
          </Chip.Root>
        </Row>
        <Output label="channels">{active.join(', ') || 'none'}</Output>
      </Stack>

      <Stack>
        <Caption>Status</Caption>
        <Row ex={(t) => ({ gap: t.vars.space[2] })}>
          <Chip.Root>
            <Chip.Label>Draft</Chip.Label>
          </Chip.Root>
          <Chip.Root data-tone="accent">
            <Chip.Label>In review</Chip.Label>
          </Chip.Root>
          <Chip.Root data-tone="success">
            <Chip.Label>Published</Chip.Label>
          </Chip.Root>
          <Chip.Root data-tone="warning">
            <Chip.Label>Expiring</Chip.Label>
          </Chip.Root>
          <Chip.Root data-tone="danger">
            <Chip.Label>Failed</Chip.Label>
          </Chip.Root>
        </Row>
      </Stack>
    </Columns>
  )
}

const storageLevel = (used: number, total: number) => {
  const ratio = used / total
  return ratio >= 0.9 ? 'danger' : ratio >= 0.7 ? 'warning' : 'ok'
}

const levelText = { ok: 'Healthy', warning: 'Getting full', danger: 'Almost full' }

function StorageMeter({ name, used, total }: { name: string; used: number; total: number }) {
  const level = storageLevel(used, total)
  return (
    <Meter.Root
      value={used}
      max={total}
      data-level={level}
      format={(v) => `${v} GB of ${total} GB, ${levelText[level]}`}
    >
      <Meter.Label>{name}</Meter.Label>
      <Meter.Value>
        {used} / {total} GB · {levelText[level]}
      </Meter.Value>
      <Meter.Track>
        <Meter.Indicator />
      </Meter.Track>
    </Meter.Root>
  )
}

function MeterDemo() {
  const [used, setUsed] = useState(120)
  const total = 200

  return (
    <Columns>
      <Stack ex={(t) => ({ gap: t.vars.space[4] })}>
        <Caption>Thresholds: warning from 70%, danger from 90%</Caption>
        <StorageMeter name="Backups" used={64} total={200} />
        <StorageMeter name="Media library" used={156} total={200} />
        <StorageMeter name="Database" used={47} total={50} />
      </Stack>
      <Stack ex={(t) => ({ gap: t.vars.space[4] })}>
        <Caption>Colour follows the value</Caption>
        <StorageMeter name="Team drive" used={used} total={total} />
        <Row>
          <Button disabled={used <= 0} onClick={() => setUsed(Math.max(used - 30, 0))}>
            Free 30 GB
          </Button>
          <Button disabled={used >= total} onClick={() => setUsed(Math.min(used + 30, total))}>
            Add 30 GB
          </Button>
        </Row>
      </Stack>
    </Columns>
  )
}

function ProgressDemo() {
  const [value, setValue] = useState(0)
  const [running, setRunning] = useState(false)
  const active = running && value < 100

  useEffect(() => {
    if (!active) return
    const id = setInterval(() => setValue((v) => Math.min(v + 10, 100)), 250)
    return () => clearInterval(id)
  }, [active])

  return (
    <Columns>
      <Stack ex={(t) => ({ gap: t.vars.space[4] })}>
        <Caption>Determinate</Caption>
        <Progress.Root value={value}>
          <Progress.Label>{value >= 100 ? 'report.pdf uploaded' : 'Uploading report.pdf'}</Progress.Label>
          <Progress.Value />
          <Progress.Track>
            <Progress.Indicator />
          </Progress.Track>
        </Progress.Root>
        <Row>
          <Button
            disabled={active}
            onClick={() => {
              if (value >= 100) setValue(0)
              setRunning(true)
            }}
          >
            {value >= 100 ? 'Upload again' : value > 0 ? 'Resume' : 'Start upload'}
          </Button>
          <Button disabled={!active} onClick={() => setRunning(false)}>
            Pause
          </Button>
        </Row>
        <Progress.Root value={2} max={5} format={(v) => `Step ${v} of 5`}>
          <Progress.Label>Onboarding</Progress.Label>
          <Progress.Value />
          <Progress.Track>
            <Progress.Indicator />
          </Progress.Track>
        </Progress.Root>
      </Stack>
      <Stack ex={(t) => ({ gap: t.vars.space[4] })}>
        <Caption>Indeterminate</Caption>
        <Progress.Root value={null}>
          <Progress.Label>Syncing contacts</Progress.Label>
          <Progress.Value>Working…</Progress.Value>
          <Progress.Track>
            <Progress.Indicator />
          </Progress.Track>
        </Progress.Root>
      </Stack>
    </Columns>
  )
}

function TabsDemo() {
  const [tab, setTab] = useState('overview')

  return (
    <Columns min={320}>
      <Stack>
        <Caption>Horizontal, controlled</Caption>
        <Tabs.Root value={tab} onValueChange={setTab}>
          <Tabs.List aria-label="Project">
            <Tabs.Tab value="overview">Overview</Tabs.Tab>
            <Tabs.Tab value="activity">Activity</Tabs.Tab>
            <Tabs.Tab value="members">Members</Tabs.Tab>
            <Tabs.Tab value="billing" disabled>
              Billing
            </Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="overview">12 open tasks, 3 due this week.</Tabs.Panel>
          <Tabs.Panel value="activity">Maya merged “Theme modes” two hours ago.</Tabs.Panel>
          <Tabs.Panel value="members">7 members, 2 pending invitations.</Tabs.Panel>
          <Tabs.Panel value="billing">Billing is managed by the workspace owner.</Tabs.Panel>
        </Tabs.Root>
        <Output label="value">{tab}</Output>
      </Stack>

      <Stack>
        <Caption>Vertical (arrow up / down)</Caption>
        <Tabs.Root orientation="vertical">
          <Tabs.List aria-label="Settings">
            <Tabs.Tab value="profile">Profile</Tabs.Tab>
            <Tabs.Tab value="notifications">Notifications</Tabs.Tab>
            <Tabs.Tab value="security">Security</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="profile">Name, avatar and time zone shown to your team.</Tabs.Panel>
          <Tabs.Panel value="notifications">Choose which events reach you by email or push.</Tabs.Panel>
          <Tabs.Panel value="security">Two-factor authentication and active sessions.</Tabs.Panel>
        </Tabs.Root>
      </Stack>
    </Columns>
  )
}

const faq = [
  {
    value: 'styles',
    q: 'Does the kit ship any styles?',
    a: 'No. Parts render unstyled and take everything from the theme.',
  },
  {
    value: 'modes',
    q: 'How do theme modes work?',
    a: 'Each mode overrides token values through CSS variables, so switching never re-renders.',
  },
  { value: 'ssr', q: 'Is server rendering supported?', a: 'Not yet documented.', disabled: true },
]

const filters = [
  { value: 'status', q: 'Status', a: 'Active, invited, suspended or expired.' },
  { value: 'role', q: 'Role', a: 'Owner, admin, editor or viewer.' },
  { value: 'activity', q: 'Last activity', a: 'Any time, last 7 days or last 30 days.' },
]

function AccordionItems({ items }: { items: { value: string; q: string; a: string; disabled?: boolean }[] }) {
  return items.map((item) => (
    <Accordion.Item key={item.value} value={item.value} disabled={item.disabled}>
      <Accordion.Header>
        <Accordion.Trigger>{item.q}</Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Panel>
        <div>{item.a}</div>
      </Accordion.Panel>
    </Accordion.Item>
  ))
}

function AccordionDemo() {
  return (
    <Columns min={320}>
      <Stack>
        <Caption>Single</Caption>
        <Accordion.Root defaultValue={['styles']}>
          <AccordionItems items={faq} />
        </Accordion.Root>
      </Stack>
      <Stack>
        <Caption>Multiple</Caption>
        <Accordion.Root multiple defaultValue={['status', 'role']}>
          <AccordionItems items={filters} />
        </Accordion.Root>
      </Stack>
    </Columns>
  )
}

type Status = 'active' | 'invited' | 'suspended' | 'expired'

type Member = {
  id: number
  name: string
  email: string
  status: Status
  note: string
  projects: number
  spend: number
}

const members: Member[] = [
  {
    id: 1, name: 'Maya Lindqvist', email: 'maya@northwind.dev', status: 'active',
    note: 'Owns the design system and reviews every theme change before release.',
    projects: 12, spend: 1840.5,
  },
  {
    id: 2, name: 'Jan Kowalski', email: 'jan@northwind.dev', status: 'active',
    note: 'Backend lead.',
    projects: 8, spend: 920,
  },
  {
    id: 3, name: 'Aiko Tanaka', email: 'aiko@northwind.dev', status: 'invited',
    note: 'Invitation sent on Monday, reminder scheduled for the end of the week.',
    projects: 0, spend: 0,
  },
  {
    id: 4, name: 'Omar Haddad', email: 'omar@northwind.dev', status: 'suspended',
    note: 'Suspended after the contract ended; data is kept for 90 days.',
    projects: 3, spend: 310.25,
  },
  {
    id: 5, name: 'Lena Fischer', email: 'lena@northwind.dev', status: 'active',
    note: 'Contractor, billing only.',
    projects: 2, spend: 4275.9,
  },
  {
    id: 6, name: 'Tomás Rivera', email: 'tomas@northwind.dev', status: 'invited',
    note: 'Waiting for SSO to be enabled on the partner domain.',
    projects: 0, spend: 0,
  },
  {
    id: 7, name: 'Priya Nair', email: 'priya@northwind.dev', status: 'active',
    note: 'Analytics and reporting.',
    projects: 5, spend: 1299,
  },
]

const statuses: { value: Status; label: string; tone?: string }[] = [
  { value: 'active', label: 'Active', tone: 'success' },
  { value: 'invited', label: 'Invited', tone: 'accent' },
  { value: 'suspended', label: 'Suspended', tone: 'danger' },
  { value: 'expired', label: 'Expired', tone: 'warning' },
]

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')

function SelectAll({ disabled }: { disabled: boolean }) {
  const { allSelected, someSelected, toggleAll } = useTable()
  return (
    <Checkbox.Root
      aria-label="Select all members"
      checked={allSelected}
      indeterminate={someSelected}
      disabled={disabled}
      onCheckedChange={toggleAll}
    >
      <Checkbox.Indicator />
    </Checkbox.Root>
  )
}

function SelectRow({ member }: { member: Member }) {
  const { isSelected, toggleSelected } = useTable()
  const locked = member.status === 'suspended'
  return (
    <Checkbox.Root
      aria-label={locked ? `${member.name} is suspended` : `Select ${member.name}`}
      checked={isSelected(member.id)}
      disabled={locked}
      onCheckedChange={() => toggleSelected(member.id)}
    >
      <Checkbox.Indicator />
    </Checkbox.Root>
  )
}

function TableDemo() {
  const [sort, setSort] = useState<TableSort | null>({ key: 'name', direction: 'asc' })
  const [selected, setSelected] = useState<TableRowValue[]>([])
  const [filter, setFilter] = useState<Status | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!loading) return
    const id = setTimeout(() => setLoading(false), 1500)
    return () => clearTimeout(id)
  }, [loading])

  const rows = members.filter((member) => !filter || member.status === filter)
  if (sort) {
    const key = sort.key as 'name' | 'status' | 'projects' | 'spend'
    const sign = sort.direction === 'asc' ? 1 : -1
    rows.sort((a, b) => {
      const x = a[key]
      const y = b[key]
      return sign * (typeof x === 'number' ? x - (y as number) : x.localeCompare(y as string))
    })
  }
  const filterLabel = statuses.find((status) => status.value === filter)?.label.toLowerCase()

  return (
    <Stack>
      <Row ex={{ justifyContent: 'space-between' }}>
        <Row role="group" aria-label="Filter by status" ex={(t) => ({ gap: t.vars.space[2] })}>
          <Chip.Root aria-pressed={filter === null} onClick={() => setFilter(null)}>
            <Chip.Label>All {members.length}</Chip.Label>
          </Chip.Root>
          {statuses.map((status) => (
            <Chip.Root
              key={status.value}
              aria-pressed={filter === status.value}
              onClick={() => setFilter(status.value)}
            >
              <Chip.Label>
                {status.label} {members.filter((member) => member.status === status.value).length}
              </Chip.Label>
            </Chip.Root>
          ))}
        </Row>
        <Button loading={loading} onClick={() => setLoading(true)}>
          Reload
        </Button>
      </Row>

      <Div ex={{ overflowX: 'auto' }}>
        <Table.Root
          aria-busy={loading}
          sort={sort}
          onSortChange={setSort}
          selected={selected}
          onSelectedChange={setSelected}
          ex={{ minWidth: 720 }}
        >
          <Table.Caption>Team members. Suspended members are shaded and cannot be selected.</Table.Caption>
          <Table.Head>
            <Table.Row>
              <Table.HeaderCell data-col="select">
                <SelectAll disabled={loading || rows.every((member) => member.status === 'suspended')} />
              </Table.HeaderCell>
              <Table.HeaderCell sortKey="name">
                <Table.SortTrigger>Member</Table.SortTrigger>
              </Table.HeaderCell>
              <Table.HeaderCell sortKey="status">
                <Table.SortTrigger>Status</Table.SortTrigger>
              </Table.HeaderCell>
              <Table.HeaderCell>Note</Table.HeaderCell>
              <Table.HeaderCell sortKey="projects" data-align="end">
                <Table.SortTrigger>Projects</Table.SortTrigger>
              </Table.HeaderCell>
              <Table.HeaderCell sortKey="spend" data-align="end">
                <Table.SortTrigger>Spend</Table.SortTrigger>
              </Table.HeaderCell>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {loading ? (
              <Table.Loading role="status">Loading members…</Table.Loading>
            ) : rows.length === 0 ? (
              <Table.Empty>
                <Stack ex={{ alignItems: 'center' }}>
                  No {filterLabel} members.
                  <Button onClick={() => setFilter(null)}>Show all members</Button>
                </Stack>
              </Table.Empty>
            ) : (
              rows.map((member) => {
                const status = statuses.find((s) => s.value === member.status)!
                return (
                  <Table.Row key={member.id} value={member.id} disabled={member.status === 'suspended'}>
                    <Table.Cell data-col="select">
                      <SelectRow member={member} />
                    </Table.Cell>
                    <Table.Cell>
                      <Row ex={(t) => ({ gap: t.vars.space[2], flexWrap: 'nowrap' })}>
                        <Avatar.Root data-size="sm" aria-hidden>
                          <Avatar.Fallback>{initials(member.name)}</Avatar.Fallback>
                        </Avatar.Root>
                        <Div ex={{ minWidth: 0 }}>
                          <Div ex={{ fontWeight: 500, whiteSpace: 'nowrap' }}>{member.name}</Div>
                          <Div ex={(t) => ({ fontSize: t.vars.font.sm, color: t.vars.color.textMuted })}>
                            {member.email}
                          </Div>
                        </Div>
                      </Row>
                    </Table.Cell>
                    <Table.Cell>
                      <Chip.Root data-tone={status.tone}>
                        <Chip.Label>{status.label}</Chip.Label>
                      </Chip.Root>
                    </Table.Cell>
                    <Table.Cell data-truncate title={member.note}>
                      {member.note}
                    </Table.Cell>
                    <Table.Cell data-align="end">{member.projects}</Table.Cell>
                    <Table.Cell data-align="end">{money.format(member.spend)}</Table.Cell>
                  </Table.Row>
                )
              })
            )}
          </Table.Body>
          <Table.Footer>
            <Table.Row>
              <Table.Cell colSpan={4} aria-live="polite">
                {selected.length > 0 ? `${selected.length} selected` : `${rows.length} of ${members.length} members`}
              </Table.Cell>
              <Table.Cell data-align="end">{rows.reduce((sum, member) => sum + member.projects, 0)}</Table.Cell>
              <Table.Cell data-align="end">
                {money.format(rows.reduce((sum, member) => sum + member.spend, 0))}
              </Table.Cell>
            </Table.Row>
          </Table.Footer>
        </Table.Root>
      </Div>
    </Stack>
  )
}

export const demos: DemoEntry[] = [
  {
    id: 'avatar',
    title: 'Avatar',
    description: 'A user image that falls back to initials while loading, when missing or when the image is broken.',
    render: AvatarDemo,
  },
  {
    id: 'card',
    title: 'Card',
    description: 'A framed surface with header, content and footer, raised through four elevation levels.',
    render: CardDemo,
  },
  {
    id: 'chip',
    title: 'Chip',
    description: 'A compact label that can be removed, clicked as a filter or coloured by status.',
    render: ChipDemo,
  },
  {
    id: 'meter',
    title: 'Meter',
    description: 'A measurement within a known range, coloured here by how close storage is to its limit.',
    render: MeterDemo,
  },
  {
    id: 'progress',
    title: 'Progress',
    description: 'Completion of a task, either as a known percentage or as an indeterminate activity bar.',
    render: ProgressDemo,
  },
  {
    id: 'tabs',
    title: 'Tabs',
    description: 'Panels switched by a horizontal or vertical tab list with arrow-key navigation.',
    render: TabsDemo,
  },
  {
    id: 'accordion',
    title: 'Accordion',
    description: 'Stacked sections that expand one at a time or several together, with an animated panel.',
    render: AccordionDemo,
  },
  {
    id: 'table',
    title: 'Table',
    description: 'A sortable, selectable data table with empty and loading states.',
    render: TableDemo,
  },
]
