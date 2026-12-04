import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import dayjs from 'dayjs'
import { Calendar } from '../calendar'
import type { DateRange } from '../types'
import { RangeCalendar, type RangeCalendarRootProps } from '.'

let dayRenders = 0

function Panel({ offset }: { offset: number }) {
  return (
    <RangeCalendar.Panel offset={offset} data-testid={`panel-${offset}`}>
      <Calendar.Header>
        {offset === 0 && <Calendar.PrevButton aria-label="Previous" />}
        <Calendar.ViewButton view="month" />
        <Calendar.ViewButton view="year" />
        {offset === 1 && <Calendar.NextButton aria-label="Next" />}
      </Calendar.Header>
      <Calendar.DayGrid
        renderDay={(date) => (
          <Calendar.Day date={date}>
            {(props) => {
              dayRenders++
              return <button {...props}>{date.date()}</button>
            }}
          </Calendar.Day>
        )}
      />
      <Calendar.MonthGrid />
      <Calendar.YearGrid />
    </RangeCalendar.Panel>
  )
}

function Example(props: RangeCalendarRootProps) {
  return (
    <RangeCalendar.Root locale="en" {...props}>
      <RangeCalendar.Panels data-testid="panels">
        <Panel offset={0} />
        <Panel offset={1} />
      </RangeCalendar.Panels>
      <Calendar.Time endpoint="start">
        <Calendar.TimeInput aria-label="From" />
      </Calendar.Time>
      <Calendar.Time endpoint="end">
        <Calendar.TimeInput aria-label="To" />
      </Calendar.Time>
      <RangeCalendar.Preset value={() => ({ start: dayjs('2030-05-01'), end: dayjs('2030-05-03') })}>
        Preset
      </RangeCalendar.Preset>
      <Calendar.Summary data-testid="summary" />
      <Calendar.Clear>Clear</Calendar.Clear>
      <Calendar.Apply>Apply</Calendar.Apply>
    </RangeCalendar.Root>
  )
}

const start = dayjs('2026-12-10T08:15:00')
const day = (name: string) => screen.getByRole('gridcell', { name })
const iso = (range: DateRange) => [range.start, range.end].map((d) => d?.format('YYYY-MM-DD HH:mm') ?? null)
const months = () => screen.getAllByRole('grid').map((g) => g.getAttribute('aria-label'))
const marked = (attr: string) =>
  [...document.querySelectorAll(`[${attr}]`)].map((el) => el.getAttribute('data-date'))

test('two panels show consecutive months and a pick completes the range', async () => {
  const onValueChange = vi.fn()
  const onApply = vi.fn()
  render(<Example defaultValue={{ start, end: null }} onValueChange={onValueChange} onApply={onApply} />)

  expect(months()).toEqual(['December 2026', 'January 2027'])
  expect(within(screen.getByTestId('panel-0')).queryByRole('gridcell', { name: '1 January 2027' })).toBeNull()
  expect(marked('data-range-start')).toEqual(['2026-12-10'])
  expect(marked('data-range-end')).toEqual(['2026-12-10'])

  await userEvent.click(day('3 January 2027'))
  expect(iso(onValueChange.mock.lastCall![0])).toEqual(['2026-12-10 08:15', '2027-01-03 00:00'])
  expect(onValueChange.mock.lastCall![1]).toEqual({ start: '10 Dec 2026', end: '3 Jan 2027' })
  expect(marked('data-range-start')).toEqual(['2026-12-10'])
  expect(marked('data-range-end')).toEqual(['2027-01-03'])
  expect(marked('data-in-range')).toHaveLength(23)
  expect(marked('data-selected')).toEqual(['2026-12-10', '2027-01-03'])
  expect(screen.getByTestId('summary').textContent).toBe('10 Dec 2026 - 3 Jan 2027, 25 days')
  expect(onApply).not.toHaveBeenCalled()

  await userEvent.click(day('20 December 2026'))
  expect(iso(onValueChange.mock.lastCall![0])).toEqual(['2026-12-20 08:15', null])
  await userEvent.click(day('5 December 2026'))
  expect(iso(onValueChange.mock.lastCall![0])).toEqual(['2026-12-05 08:15', '2026-12-20 08:15'])

  await userEvent.click(screen.getByRole('button', { name: 'Apply' }))
  expect(iso(onApply.mock.lastCall![0])).toEqual(['2026-12-05 08:15', '2026-12-20 08:15'])
  expect(onApply.mock.lastCall![1]).toBeUndefined()
})

test('hover previews the range and re-renders only the days that change', async () => {
  render(<Example defaultValue={{ start, end: null }} />)

  dayRenders = 0
  await userEvent.hover(day('13 December 2026'))
  expect(marked('data-in-range')).toEqual(['2026-12-11', '2026-12-12'])
  expect(marked('data-range-end')).toEqual(['2026-12-13'])
  expect(dayRenders).toBe(4)

  dayRenders = 0
  await userEvent.hover(day('8 December 2026'))
  expect(marked('data-range-start')).toEqual(['2026-12-08'])
  expect(marked('data-range-end')).toEqual(['2026-12-10'])
  expect(marked('data-in-range')).toEqual(['2026-12-09'])
  expect(dayRenders).toBe(6)

  await userEvent.unhover(screen.getByTestId('panels'))
  expect(marked('data-in-range')).toEqual([])
  expect(marked('data-range-end')).toEqual(['2026-12-10'])
})

test('applyOnRangeComplete applies automatically, presets move the visible month', async () => {
  const onApply = vi.fn()
  const onClear = vi.fn()
  render(<Example applyOnRangeComplete onApply={onApply} onClear={onClear} defaultValue={{ start, end: null }} />)

  await userEvent.click(day('12 December 2026'))
  expect(iso(onApply.mock.lastCall![0])).toEqual(['2026-12-10 08:15', '2026-12-12 00:00'])
  expect(onApply.mock.lastCall![1]).toBe(true)

  await userEvent.click(screen.getByRole('button', { name: 'Preset' }))
  expect(months()).toEqual(['May 2030', 'June 2030'])
  expect(screen.getByTestId('summary').textContent).toBe('1 May 2030 - 3 May 2030, 3 days')
  expect(onApply).toHaveBeenCalledTimes(2)

  await userEvent.click(screen.getByRole('button', { name: 'Clear' }))
  expect(onClear).toHaveBeenCalledTimes(1)
  expect(screen.getByTestId('summary').textContent).toBe('')
  expect(marked('data-selected')).toEqual([])
})

test('navigation and keyboard in one panel shift both', async () => {
  render(<Example defaultValue={{ start, end: null }} minDate={dayjs('2026-12-05')} />)

  expect(day('4 December 2026').hasAttribute('data-disabled')).toBe(true)

  await userEvent.click(screen.getByRole('button', { name: 'Next' }))
  expect(months()).toEqual(['January 2027', 'February 2027'])

  act(() => day('28 February 2027').focus())
  await userEvent.keyboard('{ArrowRight}')
  expect(document.activeElement?.getAttribute('data-date')).toBe('2027-03-01')
  expect(months()).toEqual(['February 2027', 'March 2027'])

  await userEvent.click(within(screen.getByTestId('panel-0')).getByRole('button', { name: 'February' }))
  await userEvent.click(within(screen.getByTestId('panel-0')).getByRole('gridcell', { name: 'Jun' }))
  expect(months()).toEqual(['June 2027', 'July 2027'])
})

test('time views edit a picked endpoint only', async () => {
  const onValueChange = vi.fn()
  render(
    <Example views={['day', 'hours', 'minutes']} defaultValue={{ start, end: null }} onValueChange={onValueChange} />,
  )
  const from = screen.getByRole<HTMLInputElement>('textbox', { name: 'From' })
  const to = screen.getByRole<HTMLInputElement>('textbox', { name: 'To' })

  expect(from.value).toBe('08:15')
  expect(to.disabled).toBe(true)
  expect(screen.getByTestId('summary').textContent).toBe('10 Dec 2026 08:15 → —')

  act(() => {
    from.setSelectionRange(0, 0)
    from.focus()
  })
  await userEvent.keyboard('{ArrowUp}')
  expect(iso(onValueChange.mock.lastCall![0])).toEqual(['2026-12-10 09:15', null])

  await userEvent.click(day('11 December 2026'))
  expect(to.disabled).toBe(false)
  expect(screen.getByTestId('summary').textContent).toBe('10 Dec 2026 09:15 → 11 Dec 2026 00:00')
})

test('controlled value and month-only views commit whole months', async () => {
  const onValueChange = vi.fn()
  render(
    <RangeCalendar.Root
      value={{ start: dayjs('2026-03-01'), end: null }}
      views={['year', 'month']}
      onValueChange={onValueChange}
    >
      <RangeCalendar.Panel>
        <Calendar.MonthGrid />
      </RangeCalendar.Panel>
    </RangeCalendar.Root>,
  )

  await userEvent.click(screen.getByRole('gridcell', { name: 'Jan' }))
  expect(iso(onValueChange.mock.lastCall![0])).toEqual(['2026-01-01 00:00', '2026-03-01 00:00'])
  expect(screen.getByRole('gridcell', { name: 'Mar' }).hasAttribute('data-selected')).toBe(true)
})
