import {
  Checkbox,
  CheckboxGroup,
  type CheckboxRootProps,
  Chip,
  Div,
  Radio,
  RadioGroup,
  type RadioRootProps,
  Select,
  type SelectOption,
  Slider,
  Switch,
  type SwitchRootProps,
} from '@salvon/ui'
import { type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { Output, Row, Stack } from '../ui'
import type { DemoEntry } from './types'

function Choice({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Div
      as="label"
      ex={(t) => ({
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: t.vars.space[2],
        fontSize: t.vars.font.md,
        cursor: 'pointer',
        '&:has([data-disabled])': { color: t.vars.color.textMuted, cursor: 'not-allowed' },
      })}
    >
      {children}
      <span>{label}</span>
    </Div>
  )
}

function Caption({ children }: { children: ReactNode }) {
  return <Div ex={(t) => ({ fontSize: t.vars.font.sm, color: t.vars.color.textMuted })}>{children}</Div>
}

function Columns({ children }: { children: ReactNode }) {
  return <Row ex={(t) => ({ alignItems: 'flex-start', gap: t.vars.space[6] })}>{children}</Row>
}

function Check({ label, ...props }: CheckboxRootProps & { label: string }) {
  return (
    <Choice label={label}>
      <Checkbox.Root {...props}>
        <Checkbox.Indicator />
      </Checkbox.Root>
    </Choice>
  )
}

function CheckboxDemo() {
  const [accepted, setAccepted] = useState(false)

  return (
    <Columns>
      <Stack>
        <Caption>States</Caption>
        <Check label="Unchecked" />
        <Check label="Checked" defaultChecked />
        <Check label="Indeterminate" indeterminate />
        <Check label="Read-only" readOnly defaultChecked />
        <Check label="Disabled" disabled />
        <Check label="Disabled checked" disabled defaultChecked />
      </Stack>
      <Stack>
        <Caption>Controlled</Caption>
        <Check label="Accept terms" checked={accepted} onCheckedChange={setAccepted} />
        <Output label="checked">{String(accepted)}</Output>
      </Stack>
    </Columns>
  )
}

const channels = [
  { value: 'email', label: 'Email' },
  { value: 'sms', label: 'SMS' },
  { value: 'push', label: 'Push' },
]

const toppings = ['Mushrooms', 'Olives', 'Peppers', 'Onions']

function CheckboxGroupDemo() {
  const [value, setValue] = useState(['email'])
  const all = value.length === channels.length

  return (
    <Columns>
      <Stack>
        <Caption>Select all parent</Caption>
        <CheckboxGroup aria-label="Notification channels" value={value} onValueChange={setValue}>
          <Check
            label="All channels"
            checked={all}
            indeterminate={value.length > 0 && !all}
            onCheckedChange={() => setValue(all ? [] : channels.map((channel) => channel.value))}
          />
          <Stack ex={(t) => ({ gap: t.vars.space[2], paddingLeft: t.vars.space[5] })}>
            {channels.map((channel) => (
              <Check key={channel.value} value={channel.value} label={channel.label} />
            ))}
          </Stack>
        </CheckboxGroup>
        <Output label="value">{JSON.stringify(value)}</Output>
      </Stack>
      <Stack>
        <Caption>At most 2 (handler returns the capped value)</Caption>
        <CheckboxGroup aria-label="Toppings" defaultValue={['Olives']} onValueChange={(next) => next.slice(-2)}>
          {toppings.map((topping) => (
            <Check key={topping} value={topping} label={topping} />
          ))}
        </CheckboxGroup>
      </Stack>
      <Stack>
        <Caption>Disabled group</Caption>
        <CheckboxGroup aria-label="Locked channels" defaultValue={['sms']} disabled>
          {channels.map((channel) => (
            <Check key={channel.value} value={channel.value} label={channel.label} />
          ))}
        </CheckboxGroup>
      </Stack>
    </Columns>
  )
}

function RadioChoice({ label, ...props }: RadioRootProps & { label: string }) {
  return (
    <Choice label={label}>
      <Radio.Root {...props}>
        <Radio.Indicator />
      </Radio.Root>
    </Choice>
  )
}

function RadioGroupDemo() {
  const [plan, setPlan] = useState('pro')

  return (
    <Columns>
      <Stack>
        <Caption>Controlled, one option disabled</Caption>
        <RadioGroup aria-label="Plan" value={plan} onValueChange={setPlan}>
          <RadioChoice value="free" label="Free" />
          <RadioChoice value="pro" label="Pro" />
          <RadioChoice value="team" label="Team" />
          <RadioChoice value="enterprise" label="Enterprise (contact sales)" disabled />
        </RadioGroup>
        <Output label="value">{plan}</Output>
      </Stack>
      <Stack>
        <Caption>Horizontal</Caption>
        <RadioGroup aria-label="Size" orientation="horizontal" defaultValue="m">
          <RadioChoice value="s" label="S" />
          <RadioChoice value="m" label="M" />
          <RadioChoice value="l" label="L" />
        </RadioGroup>
      </Stack>
      <Stack>
        <Caption>Disabled group</Caption>
        <RadioGroup aria-label="Billing" defaultValue="monthly" disabled>
          <RadioChoice value="monthly" label="Monthly" />
          <RadioChoice value="yearly" label="Yearly" />
        </RadioGroup>
      </Stack>
    </Columns>
  )
}

function Toggle({ label, ...props }: SwitchRootProps & { label: string }) {
  return (
    <Choice label={label}>
      <Switch.Root {...props}>
        <Switch.Thumb />
      </Switch.Root>
    </Choice>
  )
}

function SwitchDemo() {
  const [wifi, setWifi] = useState(true)

  return (
    <Columns>
      <Stack>
        <Caption>States</Caption>
        <Toggle label="Off" />
        <Toggle label="On" defaultChecked />
        <Toggle label="Read-only" readOnly defaultChecked />
        <Toggle label="Disabled" disabled />
        <Toggle label="Disabled on" disabled defaultChecked />
      </Stack>
      <Stack>
        <Caption>Controlled</Caption>
        <Toggle label="Wi-Fi" checked={wifi} onCheckedChange={setWifi} />
        <Output label="checked">{String(wifi)}</Output>
      </Stack>
    </Columns>
  )
}

function SliderHeader({ label, children }: { label: string; children?: ReactNode }) {
  return (
    <Div
      ex={(t) => ({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: t.vars.space[3] })}
    >
      <Div as="span" ex={(t) => ({ fontSize: t.vars.font.md, fontWeight: 600 })}>
        {label}
      </Div>
      {children}
    </Div>
  )
}

function SliderDemo() {
  const [volume, setVolume] = useState(40)
  const [committed, setCommitted] = useState(40)
  const [price, setPrice] = useState([20, 80])

  return (
    <Columns>
      <Stack>
        <Slider.Root
          value={volume}
          onValueChange={(next) => setVolume(next as number)}
          onValueCommit={(next) => setCommitted(next as number)}
        >
          <SliderHeader label="Volume">
            <Slider.Value />
          </SliderHeader>
          <Slider.Track>
            <Slider.Indicator />
            <Slider.Thumb aria-label="Volume" />
          </Slider.Track>
        </Slider.Root>
        <Row>
          <Output label="value">{volume}</Output>
          <Output label="committed">{committed}</Output>
        </Row>
      </Stack>
      <Stack>
        <Slider.Root value={price} onValueChange={(next) => setPrice(next as number[])} min={0} max={200} step={5}>
          <SliderHeader label="Price range">
            <Slider.Value>{`$${price[0]} – $${price[1]}`}</Slider.Value>
          </SliderHeader>
          <Slider.Track>
            <Slider.Indicator />
            <Slider.Thumb index={0} aria-label="Minimum price" />
            <Slider.Thumb index={1} aria-label="Maximum price" />
          </Slider.Track>
        </Slider.Root>
        <Output label="value">{JSON.stringify(price)}</Output>
      </Stack>
      <Slider.Root defaultValue={60} disabled>
        <SliderHeader label="Disabled">
          <Slider.Value />
        </SliderHeader>
        <Slider.Track>
          <Slider.Indicator />
          <Slider.Thumb aria-label="Disabled" />
        </Slider.Track>
      </Slider.Root>
      <Slider.Root defaultValue={30} orientation="vertical">
        <SliderHeader label="Vertical" />
        <Slider.Track>
          <Slider.Indicator />
          <Slider.Thumb aria-label="Vertical" />
        </Slider.Track>
        <Slider.Value />
      </Slider.Root>
    </Columns>
  )
}

function SelectField({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: (id: string) => ReactNode
}) {
  const id = useId()
  // not a wrapping <label>: its first labelable descendant would be a tag's remove button
  return (
    <Stack ex={{ gap: 6, minWidth: 0 }}>
      <Div as="label" htmlFor={id} ex={(t) => ({ fontSize: t.vars.font.md, fontWeight: 600 })}>
        {label}
      </Div>
      {children(id)}
      {hint && <Caption>{hint}</Caption>}
    </Stack>
  )
}

function SelectPopup({ empty = 'No results' }: { empty?: string }) {
  return (
    <Select.Popup>
      <Select.Loading>Searching…</Select.Loading>
      <Select.Empty>{empty}</Select.Empty>
      <Select.List />
    </Select.Popup>
  )
}

const renderTag = (option: SelectOption<string>) => (
  <Select.Tag option={option}>
    <Chip.Label>{option.label}</Chip.Label>
    <Chip.Remove aria-label={`Remove ${option.label}`} title={`Remove ${option.label}`}>
      ×
    </Chip.Remove>
  </Select.Tag>
)

const frameworks: SelectOption<string>[] = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'svelte', label: 'Svelte' },
  { value: 'solid', label: 'Solid' },
  { value: 'angular', label: 'Angular' },
  { value: 'backbone', label: 'Backbone (retired)', disabled: true },
]

const people: SelectOption<string>[] = [
  { value: 'ada', label: 'Ada Lovelace' },
  { value: 'alan', label: 'Alan Turing' },
  { value: 'grace', label: 'Grace Hopper' },
  { value: 'linus', label: 'Linus Torvalds' },
  { value: 'margaret', label: 'Margaret Hamilton' },
  { value: 'dennis', label: 'Dennis Ritchie' },
]

const labels: SelectOption<string>[] = ['bug', 'feature', 'docs', 'refactor'].map((name) => ({
  value: name,
  label: name,
}))

const cityNames = ['Amsterdam', 'Barcelona', 'Berlin', 'Bern', 'Lisbon', 'London', 'Madrid', 'Paris', 'Prague']
const cities: SelectOption<string>[] = cityNames.map((name) => ({ value: name.toLowerCase(), label: name }))

function SingleSelect() {
  const [value, setValue] = useState<string | null>('react')

  return (
    <Stack>
      <SelectField label="Single" hint="Type to filter, Escape twice to clear.">
        {(id) => (
          <Select.Root options={frameworks} value={value} onValueChange={(next) => setValue(next)}>
            <Select.Control>
              <Select.Input id={id} placeholder="Pick a framework" />
              <Select.Clear />
              <Select.Trigger />
            </Select.Control>
            <SelectPopup empty="No framework matches" />
          </Select.Root>
        )}
      </SelectField>
      <Output label="value">{JSON.stringify(value)}</Output>
    </Stack>
  )
}

function MultipleSelect() {
  const [value, setValue] = useState(['ada', 'grace', 'linus'])

  return (
    <Stack>
      <SelectField label="Multiple with tags" hint="Up to 4. Shows 2 tags until focused; Backspace removes the last.">
        {(id) => (
          <Select.Root multiple options={people} maxOptions={4} value={value} onValueChange={(next) => setValue(next)}>
            <Select.Control>
              <Select.Tags<string> limit={2}>{renderTag}</Select.Tags>
              <Select.Input id={id} placeholder={value.length ? undefined : 'Add reviewers'} />
              <Select.Clear />
              <Select.Trigger />
            </Select.Control>
            <SelectPopup empty="Nobody matches" />
          </Select.Root>
        )}
      </SelectField>
      <Output label="value">{JSON.stringify(value)}</Output>
    </Stack>
  )
}

function FreeSoloSelect() {
  const [value, setValue] = useState(['bug'])

  return (
    <Stack>
      <SelectField label="Free solo" hint="Pick a suggestion or type anything and press Enter.">
        {(id) => (
          <Select.Root multiple freeSolo options={labels} value={value} onValueChange={(next) => setValue(next)}>
            <Select.Control>
              <Select.Tags<string>>{renderTag}</Select.Tags>
              <Select.Input id={id} placeholder={value.length ? undefined : 'Add labels'} />
              <Select.Clear />
            </Select.Control>
            <SelectPopup />
          </Select.Root>
        )}
      </SelectField>
      <Output label="value">{JSON.stringify(value)}</Output>
    </Stack>
  )
}

function RemoteSelect() {
  const [value, setValue] = useState<string | null>(null)
  const [picked, setPicked] = useState<SelectOption<string> | null>(null)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SelectOption<string>[]>([])
  const [loading, setLoading] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const search = (text: string) => {
    clearTimeout(timer.current)
    setQuery(text)
    setLoading(!!text)
    if (!text) return setResults([])
    // previous results stay visible while the next request runs; the control shows the spinner
    timer.current = setTimeout(() => {
      setResults(cities.filter((city) => String(city.label).toLowerCase().includes(text.toLowerCase())))
      setLoading(false)
    }, 400)
  }

  // Select resolves the value only from `options`, so the picked option has to stay in the list between searches
  const options = picked && !results.some((option) => option.value === picked.value) ? [picked, ...results] : results

  return (
    <Stack>
      <SelectField label="Remote search" hint="Filtering is off; options come from a fake 400 ms request.">
        {(id) => (
          <Select.Root
            options={options}
            filter={false}
            loading={loading}
            value={value}
            onSearchChange={search}
            onValueChange={(next, option) => {
              setValue(next)
              setPicked(option)
            }}
          >
            <Select.Control>
              <Select.Input id={id} placeholder="Search cities" />
              <Select.Clear />
            </Select.Control>
            <SelectPopup empty={query ? `No city matches "${query}"` : 'Type to search cities'} />
          </Select.Root>
        )}
      </SelectField>
      <Output label="value">{JSON.stringify(value)}</Output>
    </Stack>
  )
}

function SelectDemo() {
  return (
    <Div
      ex={(t) => ({
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
        alignItems: 'start',
        gap: t.vars.space[5],
      })}
    >
      <SingleSelect />
      <MultipleSelect />
      <FreeSoloSelect />
      <RemoteSelect />
      <SelectField label="Error" hint="Required - pick a framework.">
        {(id) => (
          <Select.Root options={frameworks} error>
            <Select.Control>
              <Select.Input id={id} placeholder="Pick a framework" aria-required />
              <Select.Clear />
              <Select.Trigger />
            </Select.Control>
            <SelectPopup />
          </Select.Root>
        )}
      </SelectField>
      <SelectField label="Disabled">
        {(id) => (
          <Select.Root multiple options={people} defaultValue={['alan', 'margaret']} disabled>
            <Select.Control>
              <Select.Tags<string>>{renderTag}</Select.Tags>
              <Select.Input id={id} />
              <Select.Trigger />
            </Select.Control>
            <SelectPopup />
          </Select.Root>
        )}
      </SelectField>
    </Div>
  )
}

export const demos: DemoEntry[] = [
  {
    id: 'checkbox',
    title: 'Checkbox',
    description: 'A tri-state checkbox button backed by a hidden native input, so labels and forms just work.',
    render: CheckboxDemo,
  },
  {
    id: 'checkbox-group',
    title: 'CheckboxGroup',
    description:
      'Owns the checked values of its checkboxes: a select-all parent, a capped selection and a disabled group.',
    render: CheckboxGroupDemo,
  },
  {
    id: 'radio-group',
    title: 'RadioGroup',
    description:
      'A single choice from Radio items with roving focus: arrows move and check, Tab enters and leaves the group.',
    render: RadioGroupDemo,
  },
  {
    id: 'switch',
    title: 'Switch',
    description: 'An on/off control for settings that apply immediately.',
    render: SwitchDemo,
  },
  {
    id: 'slider',
    title: 'Slider',
    description:
      'Picks a number or a range by dragging or with the keyboard (arrows, Shift+arrows, PageUp/PageDown, Home/End).',
    render: SliderDemo,
  },
  {
    id: 'select',
    title: 'Select',
    description:
      'A searchable combobox: single value, multiple values as tags, free-form entries and remotely loaded options.',
    render: SelectDemo,
  },
]
