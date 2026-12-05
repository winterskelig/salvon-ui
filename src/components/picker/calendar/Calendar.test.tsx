import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import dayjs, { type Dayjs } from 'dayjs'
import 'dayjs/locale/pl'
import { ThemeProvider, createTheme } from '../../../system'
import { Calendar, type CalendarRootProps } from '.'

function Example(props: CalendarRootProps) {
  return (
    <Calendar.Root {...props}>
      <Calendar.Header>
        <Calendar.PrevButton step="year" aria-label="Previous year" />
        <Calendar.PrevButton aria-label="Previous" />
        <Calendar.ViewButton view="month" />
        <Calendar.ViewButton view="year" />
        <Calendar.NextButton aria-label="Next" />
        <Calendar.NextButton step="year" aria-label="Next year" />
      </Calendar.Header>
      <Calendar.DayGrid />
      <Calendar.MonthGrid />
      <Calendar.YearGrid />
      <Calendar.Time>
        <Calendar.TimeInput aria-label="Time" />
        <Calendar.TimeMeridiem />
        <Calendar.TimeIncrement aria-label="Up" />
        <Calendar.TimeDecrement aria-label="Down" />
      </Calendar.Time>
      <Calendar.Summary data-testid="summary" />
      <Calendar.QuickAction value={() => dayjs('2030-01-15')}>Jump</Calendar.QuickAction>
      <Calendar.Clear>Clear</Calendar.Clear>
      <Calendar.Apply>Apply</Calendar.Apply>
    </Calendar.Root>
  )
}

const value = dayjs('2026-12-15T10:30:00')
const day = (name: string) => screen.getByRole('gridcell', { name })
const iso = (d: Dayjs | null) => d?.format('YYYY-MM-DD HH:mm:ss')

test('renders the month of the value and selects a day keeping the time', async () => {
  const onValueChange = vi.fn()
  render(<Example defaultValue={value} onValueChange={onValueChange} />)

  expect(screen.getByRole('grid', { name: 'December 2026' })).not.toBeNull()
  const weekdays = screen.getAllByRole('columnheader').map((h) => h.textContent)
  expect(weekdays).toEqual(['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'])
  expect(day('15 December 2026').hasAttribute('data-selected')).toBe(true)
  expect(day('15 December 2026').getAttribute('aria-selected')).toBe('true')
  expect(day('30 November 2026').hasAttribute('data-outside-month')).toBe(true)

  await userEvent.click(day('20 December 2026'))
  expect(iso(onValueChange.mock.calls[0][0])).toBe('2026-12-20 10:30:00')
  expect(onValueChange.mock.calls[0][1]).toBe('20/12/2026')
  expect(day('20 December 2026').hasAttribute('data-selected')).toBe(true)
  expect(day('15 December 2026').hasAttribute('data-selected')).toBe(false)

  await userEvent.click(day('1 January 2027'))
  expect(screen.getByRole('grid', { name: 'January 2027' })).not.toBeNull()
})

test('marks today, disables days outside min/max and hides outside days', async () => {
  const onValueChange = vi.fn()
  const today = dayjs()
  const { rerender } = render(<Example onValueChange={onValueChange} minDate={today} />)

  const cell = day(today.format('D MMMM YYYY'))
  expect(cell.hasAttribute('data-today')).toBe(true)
  expect(cell.getAttribute('aria-current')).toBe('date')
  expect(cell.getAttribute('tabindex')).toBe('0')

  rerender(
    <Example
      defaultValue={value}
      onValueChange={onValueChange}
      minDate={dayjs('2026-12-10')}
      maxDate={dayjs('2026-12-20')}
      hideOutsideDays
    />,
  )
  expect(screen.queryByRole('gridcell', { name: '30 November 2026' })).toBeNull()
  expect(day('9 December 2026').getAttribute('aria-disabled')).toBe('true')
  expect(day('21 December 2026').hasAttribute('data-disabled')).toBe(true)
  expect(day('10 December 2026').hasAttribute('data-disabled')).toBe(false)

  await userEvent.click(day('9 December 2026'))
  expect(onValueChange).not.toHaveBeenCalled()
})

test('header steps months and years and switches views', async () => {
  const onValueChange = vi.fn()
  render(<Example defaultValue={value} onValueChange={onValueChange} />)

  await userEvent.click(screen.getByRole('button', { name: 'Next' }))
  expect(screen.getByRole('button', { name: 'January' })).not.toBeNull()
  await userEvent.click(screen.getByRole('button', { name: 'Previous year' }))
  expect(screen.getByRole('grid', { name: 'January 2026' })).not.toBeNull()

  await userEvent.click(screen.getByRole('button', { name: 'January' }))
  expect(screen.queryByRole('button', { name: 'Previous year' })).toBeNull()
  expect(screen.getByRole('grid', { name: '2026' })).not.toBeNull()
  expect(document.activeElement).toBe(screen.getByRole('gridcell', { name: 'Jan' }))
  expect(screen.getByRole('gridcell', { name: 'Dec' }).hasAttribute('data-selected')).toBe(true)

  await userEvent.click(screen.getByRole('button', { name: 'Next' }))
  await userEvent.click(screen.getByRole('button', { name: '2027' }))
  expect(screen.getByRole('button', { name: '2016 – 2031' }).hasAttribute('disabled')).toBe(true)
  expect(screen.getByRole('gridcell', { name: '2027' }).hasAttribute('data-current')).toBe(true)
  expect(screen.getByRole('gridcell', { name: '2026' }).hasAttribute('data-selected')).toBe(true)

  await userEvent.click(screen.getByRole('button', { name: 'Next' }))
  expect(screen.getByRole('grid', { name: '2032 – 2047' })).not.toBeNull()

  await userEvent.click(screen.getByRole('gridcell', { name: '2040' }))
  await userEvent.click(screen.getByRole('gridcell', { name: 'Mar' }))
  expect(screen.getByRole('grid', { name: 'March 2040' })).not.toBeNull()
  expect(document.activeElement).toBe(day('1 March 2040'))
  expect(onValueChange).not.toHaveBeenCalled()
})

test('day grid follows the grid keyboard pattern', async () => {
  const onValueChange = vi.fn()
  render(<Example defaultValue={value} onValueChange={onValueChange} minDate={dayjs('2025-11-20')} />)
  const focused = () => document.activeElement?.getAttribute('data-date')

  act(() => day('15 December 2026').focus())
  await userEvent.keyboard('{ArrowRight}')
  expect(focused()).toBe('2026-12-16')
  expect(day('16 December 2026').getAttribute('tabindex')).toBe('0')
  expect(day('15 December 2026').getAttribute('tabindex')).toBe('-1')

  await userEvent.keyboard('{ArrowDown}')
  expect(focused()).toBe('2026-12-23')
  await userEvent.keyboard('{Home}')
  expect(focused()).toBe('2026-12-21')
  await userEvent.keyboard('{End}')
  expect(focused()).toBe('2026-12-27')
  await userEvent.keyboard('{ArrowUp}{ArrowLeft}')
  expect(focused()).toBe('2026-12-19')

  await userEvent.keyboard('{ArrowDown}{ArrowDown}')
  expect(focused()).toBe('2027-01-02')
  expect(screen.getByRole('grid', { name: 'January 2027' })).not.toBeNull()

  await userEvent.keyboard('{PageUp}')
  expect(focused()).toBe('2026-12-02')
  await userEvent.keyboard('{PageDown}{PageDown}')
  expect(focused()).toBe('2027-02-02')
  await userEvent.keyboard('{Shift>}{PageUp}{/Shift}')
  expect(focused()).toBe('2026-02-02')
  await userEvent.keyboard('{Shift>}{PageUp}{/Shift}')
  expect(focused()).toBe('2025-11-20')

  await userEvent.keyboard('{Enter}')
  expect(iso(onValueChange.mock.calls[0][0])).toBe('2025-11-20 10:30:00')
})

test('month and year grids move with arrows and commit on the finest enabled view', async () => {
  const onValueChange = vi.fn()
  render(<Example defaultValue={value} onValueChange={onValueChange} views={['year', 'month']} />)
  const focused = () => document.activeElement?.getAttribute('data-date')

  expect(screen.queryByRole('grid', { name: 'December 2026' })).toBeNull()
  act(() => screen.getByRole('gridcell', { name: 'Dec' }).focus())
  await userEvent.keyboard('{ArrowRight}')
  expect(focused()).toBe('2027-01')
  await userEvent.keyboard('{ArrowDown}{End}')
  expect(focused()).toBe('2027-06')
  await userEvent.keyboard('{PageUp}{Home}')
  expect(focused()).toBe('2026-04')

  await userEvent.keyboard('{Enter}')
  expect(iso(onValueChange.mock.calls[0][0])).toBe('2026-04-15 00:00:00')
  expect(onValueChange.mock.calls[0][1]).toBe('04/2026')

  await userEvent.click(screen.getByRole('button', { name: '2026' }))
  expect(focused()).toBe('2026')
  await userEvent.keyboard('{ArrowDown}{ArrowLeft}{PageDown}')
  expect(focused()).toBe('2045')
  await userEvent.keyboard('{Enter}')
  expect(screen.getByRole('grid', { name: '2045' })).not.toBeNull()
  expect(focused()).toBe('2045-04')
})

test('time input steps and types the section at the caret', async () => {
  const onValueChange = vi.fn()
  render(
    <Example
      mode="datetime"
      views={['year', 'month', 'day', 'hours', 'minutes']}
      defaultValue={value}
      onValueChange={onValueChange}
    />,
  )
  const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Time' })

  expect(input.value).toBe('10:30')
  expect(screen.getByTestId('summary').textContent).toBe('15/12/2026 10:30')

  act(() => {
    input.setSelectionRange(0, 0)
    input.focus()
  })
  await userEvent.keyboard('{ArrowUp}')
  expect(input.value).toBe('11:30')
  expect([input.selectionStart, input.selectionEnd]).toEqual([0, 2])

  await userEvent.keyboard('{ArrowRight}{ArrowDown}')
  expect(input.value).toBe('11:29')
  expect([input.selectionStart, input.selectionEnd]).toEqual([3, 5])

  await userEvent.click(screen.getByRole('button', { name: 'Up' }))
  expect(input.value).toBe('11:30')
  expect(document.activeElement).toBe(input)

  fireEvent.change(input, { target: { value: '07:45' } })
  await userEvent.keyboard('{Enter}')
  expect(iso(onValueChange.mock.lastCall![0])).toBe('2026-12-15 07:45:00')

  fireEvent.change(input, { target: { value: 'nope' } })
  fireEvent.blur(input)
  expect(input.value).toBe('07:45')
})

test('12 hour cycle has a meridiem toggle and time mode hides the calendar', async () => {
  const onValueChange = vi.fn()
  render(<Example mode="time" hourCycle={12} defaultValue={value} onValueChange={onValueChange} />)
  const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Time' })

  expect(screen.queryByRole('grid')).toBeNull()
  expect(screen.queryByRole('button', { name: 'Next' })).toBeNull()
  expect(screen.queryByRole('button', { name: 'Jump' })).toBeNull()
  expect(input.value).toBe('10:30:00')
  expect(screen.getByTestId('summary').textContent).toBe('10:30:00 AM')

  await userEvent.click(screen.getByRole('button', { name: 'AM' }))
  expect(iso(onValueChange.mock.lastCall![0])).toBe('2026-12-15 22:30:00')
  expect(screen.getByRole('button', { name: 'PM' }).getAttribute('data-meridiem')).toBe('pm')

  fireEvent.change(input, { target: { value: '03:05:09' } })
  fireEvent.blur(input)
  expect(iso(onValueChange.mock.lastCall![0])).toBe('2026-12-15 15:05:09')
})

test('time columns step, wrap and accept typed digits', async () => {
  const onValueChange = vi.fn()
  render(
    <Calendar.Root mode="time" hourCycle={12} defaultValue={value} onValueChange={onValueChange}>
      {(['hour', 'minute', 'meridiem'] as const).map((unit) => (
        <Calendar.TimeColumn key={unit} unit={unit}>
          <Calendar.TimeIncrement aria-label={`${unit} up`} />
          <Calendar.TimeColumnInput />
          <Calendar.TimeDecrement aria-label={`${unit} down`} />
        </Calendar.TimeColumn>
      ))}
    </Calendar.Root>,
  )
  const hour = screen.getByRole<HTMLInputElement>('textbox', { name: 'hour' })
  const minute = screen.getByRole<HTMLInputElement>('textbox', { name: 'minute' })
  const meridiem = screen.getByRole<HTMLInputElement>('textbox', { name: 'meridiem' })

  expect([hour.value, minute.value, meridiem.value]).toEqual(['10', '30', 'AM'])

  await userEvent.click(screen.getByRole('button', { name: 'hour up' }))
  await userEvent.click(screen.getByRole('button', { name: 'hour up' }))
  expect([hour.value, meridiem.value]).toEqual(['12', 'PM'])

  await userEvent.click(minute)
  await userEvent.keyboard('{ArrowDown}')
  expect(minute.value).toBe('29')
  fireEvent.change(minute, { target: { value: '7' } })
  expect(minute.value).toBe('7')
  fireEvent.change(minute, { target: { value: '75' } })
  expect(minute.value).toBe('7')
  fireEvent.blur(minute)
  expect(minute.value).toBe('07')

  await userEvent.click(screen.getByRole('button', { name: 'meridiem down' }))
  expect(iso(onValueChange.mock.lastCall![0])).toBe('2026-12-15 00:07:00')
})

test('summary, quick action, clear and apply', async () => {
  const onValueChange = vi.fn()
  const onApply = vi.fn()
  const onClear = vi.fn()
  render(
    <Example
      defaultValue={value}
      locale="en"
      format="D MMM YYYY"
      onValueChange={onValueChange}
      onApply={onApply}
      onClear={onClear}
    />,
  )

  expect(screen.getByTestId('summary').textContent).toBe('15 Dec 2026')

  await userEvent.click(screen.getByRole('button', { name: 'Jump' }))
  expect(screen.getByRole('grid', { name: 'January 2030' })).not.toBeNull()
  expect(screen.getByTestId('summary').textContent).toBe('15 Jan 2030')

  await userEvent.click(screen.getByRole('button', { name: 'Apply' }))
  expect(iso(onApply.mock.calls[0][0])).toBe('2030-01-15 00:00:00')

  await userEvent.click(screen.getByRole('button', { name: 'Clear' }))
  expect(onValueChange).toHaveBeenLastCalledWith(null, '')
  expect(onClear).toHaveBeenCalledTimes(1)
  expect(screen.getByTestId('summary').hasAttribute('data-empty')).toBe(true)
})

test('locale drives month, weekday and day labels', () => {
  render(<Example defaultValue={value} locale="pl" />)

  expect(screen.getByRole('grid', { name: 'Grudzień 2026' })).not.toBeNull()
  expect(screen.getAllByRole('columnheader')[0].textContent).toBe('Pn')
  expect(screen.getByRole('button', { name: 'Grudzień' })).not.toBeNull()
  expect(day('15 grudnia 2026').hasAttribute('data-selected')).toBe(true)
})

test('controlled value follows the prop and moves the visible month', () => {
  const { rerender } = render(<Example value={value} />)
  expect(screen.getByRole('grid', { name: 'December 2026' })).not.toBeNull()

  rerender(<Example value={dayjs('2027-03-02')} />)
  expect(screen.getByRole('grid', { name: 'March 2027' })).not.toBeNull()
  expect(day('2 March 2027').hasAttribute('data-selected')).toBe(true)

  rerender(<Example value={null} />)
  expect(screen.queryByRole('gridcell', { selected: true })).toBeNull()
})

test('theme styles and slot props reach the parts, renderDay swaps the cell', () => {
  const theme = createTheme({
    components: {
      Calendar: {
        defaultProps: { hideOutsideDays: true },
        slotProps: { dayGrid: { 'aria-describedby': 'hint' } },
        styles: { day: (_, state) => ({ padding: state.selected ? 8 : 4 }) },
      },
    },
  })
  render(
    <ThemeProvider theme={theme}>
      <Calendar.Root defaultValue={value}>
        <Calendar.DayGrid
          renderDay={(date) => <Calendar.Day date={date}>{(props) => <a {...props}>{date.date()}</a>}</Calendar.Day>}
        />
      </Calendar.Root>
    </ThemeProvider>,
  )
  const grid = screen.getByRole('grid')

  expect(grid.getAttribute('aria-describedby')).toBe('hint')
  expect(getComputedStyle(grid).display).toBe('grid')
  expect(screen.queryByRole('gridcell', { name: '30 November 2026' })).toBeNull()
  expect(day('15 December 2026').tagName).toBe('A')
  expect(getComputedStyle(day('15 December 2026')).padding).toBe('8px')
  expect(getComputedStyle(day('16 December 2026')).padding).toBe('4px')
})
