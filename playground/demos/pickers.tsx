import { Calendar, type DateRange, Div, PickerInput, RangeCalendar, RangePickerInput } from '@salvon/ui'
import dayjs, { type Dayjs } from 'dayjs'
import { type ReactNode, useState } from 'react'
import { Field, Output, Row, Stack } from '../ui'
import type { DemoEntry } from './types'

const TODAY = dayjs().startOf('day')

const ICONS = {
  left: 'M10 3 5 8l5 5',
  right: 'm6 3 5 5-5 5',
  up: 'm3 10 5-5 5 5',
  down: 'm3 6 5 5 5-5',
  close: 'm4 4 8 8m0-8-8 8',
  calendar: 'M2.5 6.5h11M5 1.5v3m6-3v3M3.5 3h9a1 1 0 0 1 1 1v8.5a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z',
  clock: 'M8 4.5V8l2.5 1.5M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0Z',
}

function Icon({ name }: { name: keyof typeof ICONS }) {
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
      <path d={ICONS[name]} />
    </svg>
  )
}

const date = (value: Dayjs | null, format = 'YYYY-MM-DD') => value?.format(format) ?? 'null'
const range = (value: DateRange | null) => (value ? `${date(value.start)} → ${date(value.end)}` : 'null')

function Variant({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Stack ex={{ alignItems: 'flex-start' }}>
      <Div ex={(t) => ({ fontSize: t.vars.font.sm, fontWeight: 600, color: t.vars.color.textMuted })}>{label}</Div>
      {children}
    </Stack>
  )
}

function Month({ prev = true, next = true }: { prev?: boolean; next?: boolean }) {
  return (
    <>
      <Calendar.Header>
        {prev && (
          <Calendar.PrevButton aria-label="Previous" title="Previous">
            <Icon name="left" />
          </Calendar.PrevButton>
        )}
        <Calendar.ViewButton view="month" title="Choose month" />
        <Calendar.ViewButton view="year" title="Choose year" />
        {next && (
          <Calendar.NextButton aria-label="Next" title="Next">
            <Icon name="right" />
          </Calendar.NextButton>
        )}
      </Calendar.Header>
      <Calendar.DayGrid />
      <Calendar.MonthGrid />
      <Calendar.YearGrid />
    </>
  )
}

function TimeField() {
  return (
    <Calendar.Time>
      <Calendar.TimeInput aria-label="Time" />
      <Calendar.TimeIncrement aria-label="Increase" title="Increase">
        <Icon name="up" />
      </Calendar.TimeIncrement>
      <Calendar.TimeDecrement aria-label="Decrease" title="Decrease">
        <Icon name="down" />
      </Calendar.TimeDecrement>
    </Calendar.Time>
  )
}

function TimeColumns() {
  return (
    <Row ex={{ gap: 8 }}>
      {(['hour', 'minute', 'meridiem'] as const).map((unit) => (
        <Calendar.TimeColumn key={unit} unit={unit}>
          <Calendar.TimeIncrement aria-label={`Next ${unit}`} title={`Next ${unit}`}>
            <Icon name="up" />
          </Calendar.TimeIncrement>
          <Calendar.TimeColumnInput />
          <Calendar.TimeDecrement aria-label={`Previous ${unit}`} title={`Previous ${unit}`}>
            <Icon name="down" />
          </Calendar.TimeDecrement>
        </Calendar.TimeColumn>
      ))}
    </Row>
  )
}

function Footer({ today, apply }: { today?: boolean; apply?: boolean }) {
  return (
    <Row ex={{ gap: 8, justifyContent: 'flex-end' }}>
      {today && <Calendar.QuickAction value={() => dayjs().startOf('day')}>Today</Calendar.QuickAction>}
      <Calendar.Clear>Clear</Calendar.Clear>
      {apply && <Calendar.Apply>Apply</Calendar.Apply>}
    </Row>
  )
}

const lastDays = (count: number) => () => {
  const end = dayjs().startOf('day')
  return { start: end.subtract(count - 1, 'day'), end }
}
const wholeMonth = (offset: number) => () => {
  const month = dayjs().add(offset, 'month')
  return { start: month.startOf('month'), end: month.endOf('month').startOf('day') }
}

const PRESETS: { label: string; value: () => DateRange }[] = [
  { label: 'Last 7 days', value: lastDays(7) },
  { label: 'Last 30 days', value: lastDays(30) },
  { label: 'This month', value: wholeMonth(0) },
  { label: 'Next month', value: wholeMonth(1) },
]

function RangeBody() {
  return (
    <>
      <Row role="group" aria-label="Presets" ex={{ gap: 8 }}>
        {PRESETS.map((preset) => (
          <RangeCalendar.Preset key={preset.label} value={preset.value}>
            {preset.label}
          </RangeCalendar.Preset>
        ))}
      </Row>
      <RangeCalendar.Panels>
        <RangeCalendar.Panel offset={0}>
          <Month next={false} />
        </RangeCalendar.Panel>
        <RangeCalendar.Panel offset={1}>
          <Month prev={false} />
        </RangeCalendar.Panel>
      </RangeCalendar.Panels>
      <Row ex={{ gap: 8 }}>
        <Calendar.Summary />
        <Calendar.Clear>Clear</Calendar.Clear>
        <Calendar.Apply>Apply</Calendar.Apply>
      </Row>
    </>
  )
}

function CalendarDemo() {
  const [day, setDay] = useState<Dayjs | null>(TODAY)
  const [dateTime, setDateTime] = useState<Dayjs | null>(TODAY.hour(9).minute(30))
  const [time, setTime] = useState<Dayjs | null>(TODAY.hour(14).minute(15))
  const [bounded, setBounded] = useState<Dayjs | null>(null)

  return (
    <Row ex={(t) => ({ alignItems: 'flex-start', gap: t.vars.space[5] })}>
      <Variant label="Date">
        <Calendar.Root value={day} onValueChange={setDay}>
          <Month />
          <Footer today />
        </Calendar.Root>
        <Output label="value">{date(day)}</Output>
      </Variant>
      <Variant label="Date and time">
        <Calendar.Root
          value={dateTime}
          onValueChange={setDateTime}
          views={['year', 'month', 'day', 'hours', 'minutes']}
        >
          <Month />
          <Row ex={{ gap: 8, justifyContent: 'space-between' }}>
            <TimeField />
            <Calendar.Clear>Clear</Calendar.Clear>
          </Row>
        </Calendar.Root>
        <Output label="value">{date(dateTime, 'YYYY-MM-DD HH:mm')}</Output>
      </Variant>
      <Variant label="Min / max (3 days back, 10 ahead)">
        <Calendar.Root
          value={bounded}
          onValueChange={setBounded}
          minDate={TODAY.subtract(3, 'day')}
          maxDate={TODAY.add(10, 'day')}
        >
          <Month />
          <Footer today />
        </Calendar.Root>
        <Output label="value">{date(bounded)}</Output>
      </Variant>
      <Variant label="Time only, 12-hour">
        <Calendar.Root value={time} onValueChange={setTime} mode="time" views={['hours', 'minutes']} hourCycle={12}>
          <TimeColumns />
          <Footer />
        </Calendar.Root>
        <Output label="value">{date(time, 'HH:mm')}</Output>
      </Variant>
    </Row>
  )
}

function RangeCalendarDemo() {
  const [value, setValue] = useState<DateRange>({ start: TODAY, end: TODAY.add(4, 'day') })
  const [applied, setApplied] = useState<DateRange | null>(null)

  return (
    <Stack ex={{ alignItems: 'flex-start' }}>
      <RangeCalendar.Root value={value} onValueChange={setValue} onApply={setApplied}>
        <RangeBody />
      </RangeCalendar.Root>
      <Row>
        <Output label="value">{range(value)}</Output>
        <Output label="applied">{range(applied)}</Output>
      </Row>
    </Stack>
  )
}

function PickerInputDemo() {
  const [day, setDay] = useState<Dayjs | null>(TODAY)
  const [dateTime, setDateTime] = useState<Dayjs | null>(TODAY.hour(9).minute(30))
  const [time, setTime] = useState<Dayjs | null>(null)

  return (
    <Row ex={(t) => ({ alignItems: 'flex-start', gap: t.vars.space[5] })}>
      <Stack ex={{ alignItems: 'flex-start' }}>
        <Field label="Date" hint="Type, step a section with ↑ ↓, or open the calendar">
          <PickerInput.Root value={day} onValueChange={setDay}>
            <PickerInput.Input />
            <PickerInput.Clear aria-label="Clear date" title="Clear date">
              <Icon name="close" />
            </PickerInput.Clear>
            <PickerInput.Trigger aria-label="Open calendar" title="Open calendar">
              <Icon name="calendar" />
            </PickerInput.Trigger>
            <PickerInput.Popup aria-label="Choose date">
              <PickerInput.Calendar>
                <Month />
                <Footer today apply />
              </PickerInput.Calendar>
            </PickerInput.Popup>
          </PickerInput.Root>
        </Field>
        <Output label="value">{date(day)}</Output>
      </Stack>
      <Stack ex={{ alignItems: 'flex-start' }}>
        <Field label="Date and time" hint="Bookable from today">
          <PickerInput.Root value={dateTime} onValueChange={setDateTime} displayFormat="DD.MM.YYYY HH:mm">
            <PickerInput.Input />
            <PickerInput.Clear aria-label="Clear date and time" title="Clear date and time">
              <Icon name="close" />
            </PickerInput.Clear>
            <PickerInput.Trigger aria-label="Open date and time picker" title="Open date and time picker">
              <Icon name="calendar" />
            </PickerInput.Trigger>
            <PickerInput.Popup aria-label="Choose date and time">
              <PickerInput.Calendar views={['year', 'month', 'day', 'hours', 'minutes']} minDate={TODAY}>
                <Month />
                <Row ex={{ gap: 8, justifyContent: 'space-between' }}>
                  <TimeField />
                  <Calendar.Apply>Apply</Calendar.Apply>
                </Row>
              </PickerInput.Calendar>
            </PickerInput.Popup>
          </PickerInput.Root>
        </Field>
        <Output label="value">{date(dateTime, 'YYYY-MM-DD HH:mm')}</Output>
      </Stack>
      <Stack ex={{ alignItems: 'flex-start' }}>
        <Field label="Time" hint="12-hour columns in the popup">
          <PickerInput.Root value={time} onValueChange={setTime} displayFormat="HH:mm">
            <PickerInput.Input size={8} />
            <PickerInput.Clear aria-label="Clear time" title="Clear time">
              <Icon name="close" />
            </PickerInput.Clear>
            <PickerInput.Trigger aria-label="Open time picker" title="Open time picker">
              <Icon name="clock" />
            </PickerInput.Trigger>
            <PickerInput.Popup aria-label="Choose time">
              <PickerInput.Calendar mode="time" views={['hours', 'minutes']} hourCycle={12}>
                <TimeColumns />
                <Footer apply />
              </PickerInput.Calendar>
            </PickerInput.Popup>
          </PickerInput.Root>
        </Field>
        <Output label="value">{date(time, 'HH:mm')}</Output>
      </Stack>
      <Field label="Disabled">
        <PickerInput.Root defaultValue={TODAY} disabled>
          <PickerInput.Input />
          <PickerInput.Trigger aria-label="Open calendar" title="Open calendar">
            <Icon name="calendar" />
          </PickerInput.Trigger>
        </PickerInput.Root>
      </Field>
    </Row>
  )
}

function RangePickerInputDemo() {
  const [value, setValue] = useState<DateRange>({ start: TODAY, end: TODAY.add(6, 'day') })
  const [applied, setApplied] = useState<DateRange | null>(null)

  return (
    <Stack ex={{ alignItems: 'flex-start' }}>
      <Field label="Period" hint="Both dates are typeable; the popup previews the range on hover">
        <RangePickerInput.Root value={value} onValueChange={setValue} onApply={setApplied}>
          <RangePickerInput.Input />
          <RangePickerInput.Clear aria-label="Clear period" title="Clear period">
            <Icon name="close" />
          </RangePickerInput.Clear>
          <RangePickerInput.Trigger aria-label="Open calendar" title="Open calendar">
            <Icon name="calendar" />
          </RangePickerInput.Trigger>
          <RangePickerInput.Popup aria-label="Choose period">
            <RangePickerInput.Calendar>
              <RangeBody />
            </RangePickerInput.Calendar>
          </RangePickerInput.Popup>
        </RangePickerInput.Root>
      </Field>
      <Row>
        <Output label="value">{range(value)}</Output>
        <Output label="applied">{range(applied)}</Output>
      </Row>
    </Stack>
  )
}

export const demos: DemoEntry[] = [
  {
    id: 'calendar',
    title: 'Calendar',
    description:
      'Inline calendar for a date, a date with time, a bounded date or a time alone, with month and year views behind the title.',
    render: CalendarDemo,
  },
  {
    id: 'range-calendar',
    title: 'RangeCalendar',
    description:
      'Two linked month panels that pick a start and an end day, preview the range on hover and offer presets.',
    render: RangeCalendarDemo,
  },
  {
    id: 'picker-input',
    title: 'PickerInput',
    description:
      'Typeable date, date-time and time fields whose sections step with the arrow keys and open a calendar popup.',
    render: PickerInputDemo,
  },
  {
    id: 'range-picker-input',
    title: 'RangePickerInput',
    description: 'One field holding a start and an end date, edited by typing or through a two-month range popup.',
    render: RangePickerInputDemo,
  },
]
