import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import dayjs from 'dayjs'
import { Calendar } from '../calendar'
import { RangeCalendar } from '../range-calendar'
import type { DateRange } from '../types'
import { RangePickerInput, type RangePickerInputCalendarProps, type RangePickerInputRootProps } from '.'

function Example({ calendar, ...props }: RangePickerInputRootProps & { calendar?: RangePickerInputCalendarProps }) {
  return (
    <RangePickerInput.Root {...props}>
      <RangePickerInput.Input aria-label="Period" />
      <RangePickerInput.Clear />
      <RangePickerInput.Trigger aria-label="Open calendar" />
      <RangePickerInput.Popup aria-label="Choose period">
        <RangePickerInput.Calendar {...calendar}>
          <RangeCalendar.Panels>
            {[0, 1].map((offset) => (
              <RangeCalendar.Panel key={offset} offset={offset}>
                <Calendar.Header>
                  <Calendar.ViewButton view="month" />
                </Calendar.Header>
                <Calendar.DayGrid />
              </RangeCalendar.Panel>
            ))}
          </RangeCalendar.Panels>
          <Calendar.Summary data-testid="summary" />
          <Calendar.Clear>Clear all</Calendar.Clear>
          <Calendar.Apply>Apply</Calendar.Apply>
        </RangePickerInput.Calendar>
      </RangePickerInput.Popup>
    </RangePickerInput.Root>
  )
}

const value = { start: dayjs('2026-12-09'), end: dayjs('2026-12-12') }
const input = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Period' })
const iso = (range: DateRange) => [range.start, range.end].map((d) => d?.format('YYYY-MM-DD') ?? null)
const caret = (at: number) =>
  act(() => {
    input().focus()
    input().setSelectionRange(at, at)
  })

test('shows both endpoints, masks the missing one and commits typed text', async () => {
  const onValueChange = vi.fn()
  render(<Example defaultValue={{ start: value.start, end: null }} onValueChange={onValueChange} />)

  expect(input().placeholder).toBe('DD.MM.YYYY - DD.MM.YYYY')
  expect(input().value).toBe('09.12.2026 - DD.MM.YYYY')

  await userEvent.clear(input())
  await userEvent.type(input(), '20.12.2026 - 01.12.2026{Enter}')
  expect(iso(onValueChange.mock.lastCall![0])).toEqual(['2026-12-01', '2026-12-20'])
  expect(onValueChange.mock.lastCall![1]).toEqual({ start: '01.12.2026', end: '20.12.2026' })
  expect(input().value).toBe('01.12.2026 - 20.12.2026')

  await userEvent.clear(input())
  await userEvent.type(input(), '05.12.2026 - nope')
  await userEvent.tab()
  expect(input().value).toBe('05.12.2026 - 20.12.2026')

  await userEvent.clear(input())
  await userEvent.tab()
  expect(iso(onValueChange.mock.lastCall![0])).toEqual([null, null])
  expect(input().value).toBe('')
})

test('arrow keys step the endpoint section under the caret', async () => {
  const onValueChange = vi.fn()
  render(<Example defaultValue={value} onValueChange={onValueChange} />)

  caret(4)
  await userEvent.keyboard('{ArrowDown}')
  expect(input().value).toBe('09.11.2026 - 12.12.2026')
  expect([input().selectionStart, input().selectionEnd]).toEqual([3, 5])

  caret(14)
  await userEvent.keyboard('{ArrowUp}')
  expect(input().value).toBe('09.11.2026 - 13.12.2026')
  expect([input().selectionStart, input().selectionEnd]).toEqual([13, 15])

  caret(21)
  await userEvent.keyboard('{ArrowDown}')
  expect(iso(onValueChange.mock.lastCall![0])).toEqual(['2025-12-13', '2026-11-09'])
})

test('popup picks a range, applies and clears', async () => {
  const onApply = vi.fn()
  const onClear = vi.fn()
  render(<Example defaultValue={value} separator=" → " onApply={onApply} onClear={onClear} />)
  const trigger = screen.getByRole('button', { name: 'Open calendar' })

  expect(input().value).toBe('09.12.2026 → 12.12.2026')
  await userEvent.click(trigger)
  const months = screen.getAllByRole('grid').map((g) => g.getAttribute('aria-label'))
  expect(months).toEqual(['December 2026', 'January 2027'])
  expect(document.activeElement?.getAttribute('data-date')).toBe('2026-12-09')
  expect(screen.getByTestId('summary').textContent).toBe('9 Dec 2026 - 12 Dec 2026, 4 days')

  await userEvent.click(screen.getByRole('gridcell', { name: '20 December 2026' }))
  expect(input().value).toBe('20.12.2026 → DD.MM.YYYY')
  await userEvent.click(screen.getByRole('gridcell', { name: '2 January 2027' }))
  expect(input().value).toBe('20.12.2026 → 02.01.2027')

  await userEvent.click(screen.getByRole('button', { name: 'Apply' }))
  expect(iso(onApply.mock.lastCall![0])).toEqual(['2026-12-20', '2027-01-02'])
  expect(screen.queryByRole('dialog')).toBeNull()

  await userEvent.click(trigger)
  await userEvent.click(screen.getByRole('button', { name: 'Clear all' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(input().value).toBe('')
  expect(onClear).toHaveBeenCalledTimes(1)
})

test('applyOnRangeComplete applies without closing the popup', async () => {
  const onApply = vi.fn()
  render(
    <Example
      defaultValue={{ start: value.start, end: null }}
      onApply={onApply}
      calendar={{ applyOnRangeComplete: true }}
    />,
  )

  await userEvent.click(screen.getByRole('button', { name: 'Open calendar' }))
  await userEvent.click(screen.getByRole('gridcell', { name: '12 December 2026' }))
  expect(iso(onApply.mock.lastCall![0])).toEqual(['2026-12-09', '2026-12-12'])
  expect(onApply.mock.lastCall![1]).toBe(true)
  expect(screen.queryByRole('dialog')).not.toBeNull()
})

test('controlled null is an empty range', async () => {
  const onValueChange = vi.fn()
  render(<Example value={null} onValueChange={onValueChange} />)

  expect(input().value).toBe('')
  expect(screen.queryByRole('button', { name: 'clear' })).toBeNull()

  await userEvent.click(screen.getByRole('button', { name: 'Open calendar' }))
  const today = dayjs()
  await userEvent.click(screen.getByRole('gridcell', { name: today.format('D MMMM YYYY') }))
  expect(iso(onValueChange.mock.lastCall![0])).toEqual([today.format('YYYY-MM-DD'), null])
  expect(input().value).toBe('')
})
