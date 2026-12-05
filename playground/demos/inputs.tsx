import {
  Button,
  Div,
  type DivProps,
  Input,
  InputNumber,
  PinPad,
  type PinPadInputProps,
  Toggle,
  ToggleGroup,
} from '@salvon/ui'
import { type ReactNode, useEffect, useState } from 'react'
import { Field, Output, Row, Stack } from '../ui'
import type { DemoEntry } from './types'

function Grid(props: DivProps) {
  return (
    <Div
      ex={(t) => ({
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        alignItems: 'start',
        gap: t.vars.space[4],
      })}
      {...props}
    />
  )
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  )
}

const trash = <path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.5 8.5h6l.5-8.5" />
const speaker = <path d="M2 6h2.5L8 3v10L4.5 10H2z" />

function ButtonDemo() {
  const [saving, setSaving] = useState(false)
  const [saves, setSaves] = useState(0)

  useEffect(() => {
    if (!saving) return
    const id = setTimeout(() => {
      setSaving(false)
      setSaves((n) => n + 1)
    }, 1200)
    return () => clearTimeout(id)
  }, [saving])

  return (
    <Stack>
      <Row>
        <Button>Default</Button>
        <Button data-variant="primary">Primary</Button>
        <Button data-variant="danger">Delete</Button>
        <Button data-variant="ghost">Ghost</Button>
        <Button data-variant="ghost" data-icon aria-label="Delete" title="Delete">
          <Icon>{trash}</Icon>
        </Button>
      </Row>
      <Row>
        <Button disabled>Disabled</Button>
        <Button data-variant="primary" disabled>
          Disabled
        </Button>
        <Button loading>Loading</Button>
        <Button data-variant="ghost">
          {(props) => (
            <a {...props} href="#button">
              Rendered as a link
            </a>
          )}
        </Button>
      </Row>
      <Row>
        <Button data-variant="primary" loading={saving} onClick={() => setSaving(true)}>
          {saving ? 'Saving' : 'Save'}
        </Button>
        <Output label="saves">{saves}</Output>
      </Row>
    </Stack>
  )
}

function ToggleDemo() {
  const [pinned, setPinned] = useState(false)

  return (
    <Stack>
      <Row>
        <Toggle>Uncontrolled</Toggle>
        <Toggle defaultPressed>Pressed</Toggle>
        <Toggle disabled>Disabled</Toggle>
        <Toggle disabled defaultPressed>
          Disabled pressed
        </Toggle>
        <Toggle aria-label="Mute" title="Mute">
          {(props, state) => (
            <button {...props}>
              <Icon>
                {speaker}
                {state.pressed ? <path d="M11 6l3.5 4M14.5 6L11 10" /> : <path d="M11 5.5a3.5 3.5 0 0 1 0 5" />}
              </Icon>
              {state.pressed ? 'Muted' : 'Sound on'}
            </button>
          )}
        </Toggle>
      </Row>
      <Row>
        <Toggle pressed={pinned} onPressedChange={setPinned}>
          Pin to top
        </Toggle>
        <Output label="pressed">{String(pinned)}</Output>
      </Row>
    </Stack>
  )
}

function ToggleGroupDemo() {
  const [align, setAlign] = useState(['left'])
  const [marks, setMarks] = useState(['bold'])

  return (
    <Grid>
      <Stack>
        <ToggleGroup aria-label="Alignment" value={align} onValueChange={setAlign}>
          <Toggle value="left">Left</Toggle>
          <Toggle value="center">Center</Toggle>
          <Toggle value="right">Right</Toggle>
        </ToggleGroup>
        <Output label="single">{JSON.stringify(align)}</Output>
      </Stack>
      <Stack>
        <ToggleGroup aria-label="Text style" multiple value={marks} onValueChange={setMarks}>
          <Toggle value="bold" aria-label="Bold" title="Bold">
            <b>B</b>
          </Toggle>
          <Toggle value="italic" aria-label="Italic" title="Italic">
            <i>I</i>
          </Toggle>
          <Toggle value="underline" aria-label="Underline" title="Underline">
            <u>U</u>
          </Toggle>
          <Toggle value="strike" aria-label="Strikethrough (unavailable)" title="Strikethrough (unavailable)" disabled>
            <s>S</s>
          </Toggle>
        </ToggleGroup>
        <Output label="multiple">{JSON.stringify(marks)}</Output>
      </Stack>
      <Row ex={{ alignItems: 'flex-start' }}>
        <ToggleGroup aria-label="Density" orientation="vertical" defaultValue={['cozy']}>
          <Toggle value="compact">Compact</Toggle>
          <Toggle value="cozy">Cozy</Toggle>
          <Toggle value="roomy">Roomy</Toggle>
        </ToggleGroup>
        <ToggleGroup aria-label="View (disabled)" disabled defaultValue={['list']}>
          <Toggle value="list">List</Toggle>
          <Toggle value="grid">Grid</Toggle>
        </ToggleGroup>
      </Row>
    </Grid>
  )
}

function InputDemo() {
  const [email, setEmail] = useState('')
  const invalid = email !== '' && !/^\S+@\S+\.\S+$/.test(email)

  return (
    <Stack>
      <Grid>
        <Field label="Name" hint="Uncontrolled">
          <Input placeholder="Ada Lovelace" />
        </Field>
        <Field label="Email" hint={invalid ? 'Enter a valid email address' : 'Validated while typing'}>
          <Input type="email" placeholder="ada@example.com" value={email} onValueChange={setEmail} invalid={invalid} />
        </Field>
        <Field label="Workspace" hint="Disabled">
          <Input defaultValue="salvon" disabled />
        </Field>
        <Field label="API key" hint="Read-only">
          <Input defaultValue="sk-demo-1234" readOnly />
        </Field>
      </Grid>
      <Row>
        <Output label="value">{JSON.stringify(email)}</Output>
        <Output label="invalid">{String(invalid)}</Output>
      </Row>
    </Stack>
  )
}

function Stepper() {
  return (
    <>
      <InputNumber.Input />
      <InputNumber.Decrement />
      <InputNumber.Increment />
    </>
  )
}

function InputNumberDemo() {
  const [quantity, setQuantity] = useState<number | null>(1)
  const [price, setPrice] = useState<number | null>(9.5)

  return (
    <Stack>
      <Grid>
        <Field label="Quantity" hint="0 to 10, clamped on blur or Enter">
          <InputNumber.Root value={quantity} onValueChange={setQuantity} min={0} max={10} precision={0}>
            <Stepper />
          </InputNumber.Root>
        </Field>
        <Field label="Price" hint="Step 0.25, two decimals, comma or dot">
          <InputNumber.Root value={price} onValueChange={setPrice} min={0} step={0.25} precision={2} decimalSeparator="both">
            <Stepper />
          </InputNumber.Root>
        </Field>
        <Field label="Seats" hint="Disabled">
          <InputNumber.Root defaultValue={4} disabled>
            <Stepper />
          </InputNumber.Root>
        </Field>
        <Field label="Invoice no." hint="Read-only">
          <InputNumber.Root defaultValue={1042} readOnly>
            <Stepper />
          </InputNumber.Root>
        </Field>
      </Grid>
      <Row>
        <Output label="quantity">{String(quantity)}</Output>
        <Output label="price">{String(price)}</Output>
      </Row>
    </Stack>
  )
}

const cells = (length: number, props?: Omit<PinPadInputProps, 'index'>) =>
  Array.from({ length }, (_, i) => <PinPad.Input key={i} index={i} {...props} />)

function PinPadDemo() {
  const [pin, setPin] = useState<string[]>([])
  const [coupon, setCoupon] = useState<string | null>(null)
  const code = pin.join('')
  const complete = code.length === 4
  const wrong = complete && code !== '1234'

  return (
    <Stack>
      <Grid>
        <Stack>
          <Field label="Verification code" hint="Controlled, the code is 1234">
            <PinPad.Root length={4} value={pin} onValueChange={(_, next) => setPin(next)}>
              {cells(4, { inputMode: 'numeric', 'aria-invalid': wrong || undefined })}
            </PinPad.Root>
          </Field>
          <Row>
            <Div
              role="status"
              ex={(t) => ({
                fontSize: t.vars.font.sm,
                fontWeight: 600,
                color: wrong ? t.vars.color.danger : complete ? t.vars.color.success : t.vars.color.textMuted,
              })}
            >
              {wrong ? 'Wrong code' : complete ? 'Verified' : 'Waiting for 4 digits'}
            </Div>
            <Button data-variant="ghost" disabled={!code} onClick={() => setPin([])}>
              Clear
            </Button>
          </Row>
        </Stack>
        <Field label="Coupon" hint="Uppercased, paste fills every cell">
          <PinPad.Root defaultValue={['S', 'V']} onValueChange={() => setCoupon(null)} onComplete={setCoupon}>
            {cells(6)}
          </PinPad.Root>
        </Field>
        <Field label="Expired code" hint="Disabled">
          <PinPad.Root length={4} defaultValue={['4', '0', '7', '1']}>
            {cells(4, { disabled: true })}
          </PinPad.Root>
        </Field>
      </Grid>
      <Row>
        <Output label="code">{JSON.stringify(code)}</Output>
        <Output label="coupon completed">{coupon ?? 'not yet'}</Output>
      </Row>
    </Stack>
  )
}

export const demos: DemoEntry[] = [
  {
    id: 'button',
    title: 'Button',
    description: 'A native button with a loading state that blocks clicks but keeps focus.',
    render: ButtonDemo,
  },
  {
    id: 'toggle',
    title: 'Toggle',
    description: 'A two-state button that stays pressed until clicked again.',
    render: ToggleDemo,
  },
  {
    id: 'toggle-group',
    title: 'ToggleGroup',
    description: 'A set of toggles sharing one value, single or multiple, with arrow-key roving focus.',
    render: ToggleGroupDemo,
  },
  {
    id: 'input',
    title: 'Input',
    description: 'A text field exposing invalid, disabled and focused state for styling.',
    render: InputDemo,
  },
  {
    id: 'input-number',
    title: 'InputNumber',
    description: 'A numeric field that filters typing, clamps and rounds on commit, and steps with buttons or arrow keys.',
    render: InputNumberDemo,
  },
  {
    id: 'pin-pad',
    title: 'PinPad',
    description: 'A row of single-character cells for codes, with auto-advance, backspace walking and paste.',
    render: PinPadDemo,
  },
]
