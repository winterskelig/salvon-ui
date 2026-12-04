import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import dayjs, { type Dayjs } from 'dayjs'
import { ThemeProvider, createTheme } from '../../../system'
import { Calendar } from '../calendar'
import { getRangeSections, getSections, sectionAtCaret } from '../section-step'
import { PickerInput, type PickerInputCalendarProps, type PickerInputRootProps } from '.'

function Example({ calendar, ...props }: PickerInputRootProps & { calendar?: PickerInputCalendarProps }) {
  return (
    <>
      <PickerInput.Root {...props}>
        <PickerInput.Input aria-label="Date" />
        <PickerInput.Clear />
        <PickerInput.Trigger aria-label="Open calendar" />
        <PickerInput.Popup aria-label="Choose date">
          <PickerInput.Calendar {...calendar}>
            <Calendar.Header>
              <Calendar.PrevButton aria-label="Previous" />
              <Calendar.ViewButton view="month" />
              <Calendar.ViewButton view="year" />
              <Calendar.NextButton aria-label="Next" />
            </Calendar.Header>
            <Calendar.DayGrid />
            <Calendar.MonthGrid />
            <Calendar.YearGrid />
            <Calendar.Time>
              <Calendar.TimeInput aria-label="Time" />
            </Calendar.Time>
            <Calendar.Clear>Clear all</Calendar.Clear>
            <Calendar.Apply>Apply</Calendar.Apply>
          </PickerInput.Calendar>
        </PickerInput.Popup>
      </PickerInput.Root>
      <button>Outside</button>
    </>
  )
}

const value = dayjs('2026-12-09T10:30:00')
const input = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Date' })
const iso = (d: Dayjs | null) => d?.format('YYYY-MM-DD HH:mm') ?? null
const caret = (at: number) =>
  act(() => {
    input().focus()
    input().setSelectionRange(at, at)
  })

test('sections follow the format and the rendered value', () => {
  expect(getSections('D.M.YYYY HH:mm', '9.12.2026 10:30')).toEqual([
    { start: 0, end: 1, unit: 'day' },
    { start: 2, end: 4, unit: 'month' },
    { start: 5, end: 9, unit: 'year' },
    { start: 10, end: 12, unit: 'hour' },
    { start: 13, end: 15, unit: 'minute' },
  ])
  expect(getSections('DD.MM.YYYY', 'DD.MM.YYYY').map((s) => [s.start, s.end])).toEqual([[0, 2], [3, 5], [6, 10]])

  const range = getRangeSections('DD.MM.YYYY', ' - ', '01.02.2026 - DD.MM.YYYY')
  expect(sectionAtCaret(range, 4)).toMatchObject({ unit: 'month', part: 'start' })
  expect(sectionAtCaret(range, 14)).toMatchObject({ unit: 'day', part: 'end', start: 13, end: 15 })
  expect(sectionAtCaret(range, 99)).toMatchObject({ unit: 'year', part: 'end' })
})

test('shows the formatted value, the format as placeholder and commits typed text', async () => {
  const onValueChange = vi.fn()
  render(<Example defaultValue={value} onValueChange={onValueChange} />)

  expect(input().value).toBe('09.12.2026')
  expect(input().placeholder).toBe('DD.MM.YYYY')

  await userEvent.clear(input())
  await userEvent.type(input(), '24.01.2027{Enter}')
  expect(iso(onValueChange.mock.lastCall![0])).toBe('2027-01-24 10:30')
  expect(onValueChange.mock.lastCall![1]).toBe('24.01.2027')

  await userEvent.clear(input())
  await userEvent.type(input(), '99.99.2027')
  await userEvent.tab()
  expect(input().value).toBe('24.01.2027')
  expect(onValueChange).toHaveBeenCalledTimes(1)

  await userEvent.clear(input())
  await userEvent.tab()
  expect(onValueChange).toHaveBeenLastCalledWith(null, '')
})

test('arrow keys step the section at the caret and keep it selected', async () => {
  const onValueChange = vi.fn()
  render(<Example defaultValue={value} displayFormat="D.M.YYYY" onValueChange={onValueChange} />)

  caret(0)
  await userEvent.keyboard('{ArrowUp}')
  expect(input().value).toBe('10.12.2026')
  expect([input().selectionStart, input().selectionEnd]).toEqual([0, 2])

  caret(4)
  await userEvent.keyboard('{ArrowUp}')
  expect(input().value).toBe('10.1.2027')
  expect([input().selectionStart, input().selectionEnd]).toEqual([3, 4])

  caret(9)
  await userEvent.keyboard('{ArrowDown}')
  expect(input().value).toBe('10.1.2026')
  expect(iso(onValueChange.mock.lastCall![0])).toBe('2026-01-10 10:30')
})

test('stepping an empty input starts from today', async () => {
  const onValueChange = vi.fn()
  render(<Example onValueChange={onValueChange} />)

  caret(0)
  await userEvent.keyboard('{ArrowUp}')
  expect(iso(onValueChange.mock.lastCall![0])).toBe(dayjs().startOf('day').add(1, 'day').format('YYYY-MM-DD HH:mm'))
})

test('clear button empties the value and hides itself', async () => {
  const onValueChange = vi.fn()
  const onClear = vi.fn()
  render(<Example defaultValue={value} onValueChange={onValueChange} onClear={onClear} />)

  await userEvent.click(screen.getByRole('button', { name: 'clear' }))
  expect(input().value).toBe('')
  expect(onValueChange).toHaveBeenLastCalledWith(null, '')
  expect(onClear).toHaveBeenCalledTimes(1)
  expect(screen.queryByRole('button', { name: 'clear' })).toBeNull()
})

test('trigger opens the calendar popup with focus on the selected day', async () => {
  const onValueChange = vi.fn()
  const onApply = vi.fn()
  render(<Example defaultValue={value} onValueChange={onValueChange} onApply={onApply} />)
  const trigger = screen.getByRole('button', { name: 'Open calendar' })

  expect(screen.queryByRole('dialog')).toBeNull()
  expect(trigger.getAttribute('aria-expanded')).toBe('false')

  await userEvent.click(trigger)
  const popup = screen.getByRole('dialog', { name: 'Choose date' })
  expect(popup.parentElement).toBe(document.body)
  expect(popup.hasAttribute('data-open')).toBe(true)
  expect(popup.getAttribute('data-side')).toBe('bottom')
  expect(trigger.getAttribute('aria-controls')).toBe(popup.id)
  expect(document.activeElement).toBe(within(popup).getByRole('gridcell', { name: '9 December 2026' }))

  await userEvent.keyboard('{ArrowRight}{Enter}')
  expect(input().value).toBe('10.12.2026')
  expect(screen.queryByRole('dialog')).not.toBeNull()

  await userEvent.click(screen.getByRole('button', { name: 'Apply' }))
  expect(iso(onApply.mock.lastCall![0])).toBe('2026-12-10 10:30')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(trigger)
})

test('popup closes on Escape, outside press and calendar clear', async () => {
  const onOpenChange = vi.fn()
  const onClear = vi.fn()
  render(<Example defaultValue={value} onOpenChange={onOpenChange} onClear={onClear} />)
  const trigger = screen.getByRole('button', { name: 'Open calendar' })

  await userEvent.click(trigger)
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(trigger)

  await userEvent.click(trigger)
  await userEvent.click(screen.getByRole('button', { name: 'Next' }))
  expect(screen.queryByRole('dialog')).not.toBeNull()
  await userEvent.click(screen.getByRole('button', { name: 'Outside' }))
  expect(screen.queryByRole('dialog')).toBeNull()

  await userEvent.click(trigger)
  await userEvent.click(screen.getByRole('button', { name: 'Clear all' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(input().value).toBe('')
  expect(onClear).toHaveBeenCalledTimes(1)
  expect(onOpenChange.mock.calls).toEqual([[true], [false], [true], [false], [true], [false]])
})

test('date-time picker edits date in the input and time in the popup', async () => {
  const onValueChange = vi.fn()
  render(
    <Example
      defaultValue={value}
      displayFormat="DD.MM.YYYY HH:mm"
      onValueChange={onValueChange}
      calendar={{ views: ['year', 'month', 'day', 'hours', 'minutes'], minDate: dayjs('2026-12-05') }}
    />,
  )

  expect(input().value).toBe('09.12.2026 10:30')
  caret(12)
  await userEvent.keyboard('{ArrowUp}')
  expect(input().value).toBe('09.12.2026 11:30')

  await userEvent.click(screen.getByRole('button', { name: 'Open calendar' }))
  expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Time' }).value).toBe('11:30')
  expect(screen.getByRole('gridcell', { name: '4 December 2026' }).hasAttribute('data-disabled')).toBe(true)

  await userEvent.click(screen.getByRole('gridcell', { name: '20 December 2026' }))
  expect(input().value).toBe('20.12.2026 11:30')
})

test('disabled blocks the input and the trigger, theme reaches the shared parts', () => {
  const theme = createTheme({
    components: {
      PickerInput: {
        defaultProps: { displayFormat: 'YYYY/MM/DD' },
        styles: { input: { padding: 6 } },
      },
    },
  })
  render(
    <ThemeProvider theme={theme}>
      <Example defaultValue={value} disabled />
    </ThemeProvider>,
  )

  expect(input().value).toBe('2026/12/09')
  expect(input().disabled).toBe(true)
  expect(getComputedStyle(input()).padding).toBe('6px')
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Open calendar' }).disabled).toBe(true)
  expect(screen.queryByRole('button', { name: 'clear' })).toBeNull()
  expect(screen.getByRole('group').hasAttribute('data-disabled')).toBe(true)
})

test('typed time is committed when the format shows it, kept otherwise', async () => {
  const onValueChange = vi.fn()
  const { unmount } = render(
    <Example defaultValue={value} displayFormat="DD.MM.YYYY HH:mm" onValueChange={onValueChange} />,
  )
  await userEvent.clear(input())
  await userEvent.type(input(), '10.12.2026 12:45{Enter}')
  expect(iso(onValueChange.mock.lastCall![0])).toBe('2026-12-10 12:45')
  unmount()

  onValueChange.mockClear()
  render(<Example defaultValue={value} displayFormat="DD.MM.YYYY" onValueChange={onValueChange} />)
  await userEvent.clear(input())
  await userEvent.type(input(), '10.12.2026{Enter}')
  expect(iso(onValueChange.mock.lastCall![0])).toBe('2026-12-10 10:30')
})
