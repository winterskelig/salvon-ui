import { ThemeProvider } from '@salvon/ui'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import dayjs from 'dayjs'
import { theme } from '../theme'
import { demos } from './pickers'

const month = dayjs().startOf('month')
// never today, so every pick changes the value
const pick = dayjs().date() === 15 ? 16 : 15
const label = (day: number) => month.date(day).format('D MMMM YYYY')
const iso = (day: number) => month.date(day).format('YYYY-MM-DD')

function show(id: string) {
  const Demo = demos.find((demo) => demo.id === id)!.render
  render(
    <ThemeProvider theme={theme}>
      <Demo />
    </ThemeProvider>,
  )
}

test('exposes the four picker demos', () => {
  expect(demos.map((demo) => demo.id)).toEqual(['calendar', 'range-calendar', 'picker-input', 'range-picker-input'])
})

test('calendar picks a date and a themed day carries its state styles', async () => {
  show('calendar')

  const cell = screen.getAllByRole('gridcell', { name: label(pick) })[0]
  await userEvent.click(cell)
  expect(cell.hasAttribute('data-selected')).toBe(true)
  const plain = screen.getAllByRole('gridcell', { name: label(pick + 1) })[0]
  expect(getComputedStyle(cell).backgroundColor).not.toBe(getComputedStyle(plain).backgroundColor)
  expect(screen.getByText(`value: ${iso(pick)}`)).toBeTruthy()

  await userEvent.click(screen.getByRole('button', { name: 'Next hour' }))
  expect(screen.getByText('value: 15:15')).toBeTruthy()
})

test('range calendar picks a range, applies it and takes a preset', async () => {
  show('range-calendar')

  await userEvent.click(screen.getByRole('gridcell', { name: label(10) }))
  await userEvent.click(screen.getByRole('gridcell', { name: label(13) }))
  expect(screen.getByText(`value: ${iso(10)} → ${iso(13)}`)).toBeTruthy()
  expect(document.querySelectorAll('[data-in-range]')).toHaveLength(2)

  await userEvent.click(screen.getByRole('button', { name: 'Apply' }))
  expect(screen.getByText(`applied: ${iso(10)} → ${iso(13)}`)).toBeTruthy()

  await userEvent.click(screen.getByRole('button', { name: 'Last 7 days' }))
  const today = dayjs()
  expect(
    screen.getByText(`value: ${today.subtract(6, 'day').format('YYYY-MM-DD')} → ${today.format('YYYY-MM-DD')}`),
  ).toBeTruthy()
})

test('picker input picks a date from the popup', async () => {
  show('picker-input')

  await userEvent.click(screen.getAllByRole('button', { name: 'Open calendar' })[0])
  const popup = screen.getByRole('dialog', { name: 'Choose date' })
  expect(getComputedStyle(popup).zIndex).toBe('1000')

  await userEvent.click(within(popup).getByRole('gridcell', { name: label(pick) }))
  expect(screen.getByText(`value: ${iso(pick)}`)).toBeTruthy()
  expect(screen.getByDisplayValue(month.date(pick).format('DD.MM.YYYY'))).toBeTruthy()

  await userEvent.click(within(popup).getByRole('button', { name: 'Apply' }))
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('range picker input picks a range from the popup', async () => {
  show('range-picker-input')

  await userEvent.click(screen.getByRole('button', { name: 'Open calendar' }))
  const popup = screen.getByRole('dialog', { name: 'Choose period' })
  await userEvent.click(within(popup).getByRole('gridcell', { name: label(10) }))
  await userEvent.click(within(popup).getByRole('gridcell', { name: label(13) }))
  const format = (day: number) => month.date(day).format('DD.MM.YYYY')
  expect(screen.getByDisplayValue(`${format(10)} → ${format(13)}`)).toBeTruthy()

  await userEvent.click(within(popup).getByRole('button', { name: 'Apply' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.getByText(`applied: ${iso(10)} → ${iso(13)}`)).toBeTruthy()
})
