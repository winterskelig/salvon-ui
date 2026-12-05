import dayjs from 'dayjs'
import { Fragment, type KeyboardEvent, type ReactNode } from 'react'
import { Div, type DivProps, useProps } from '../../../system'
import { composeEventHandlers } from '../../../utils/compose-event-handlers'
import { mergeRefs } from '../../../utils/merge-refs'
import CalendarMonth from './CalendarMonth'
import { useCalendarContext, useCalendarRootContext } from './context'
import { useGridFocus } from './use-grid-focus'

const COLUMNS = 3

export type CalendarMonthGridProps = DivProps<'div'> & {
  renderMonth?: (month: number) => ReactNode
}

export default function CalendarMonthGrid(props: CalendarMonthGridProps) {
  const { renderMonth, ref, onKeyDown, ...rest } = useProps('Calendar', props, 'monthGrid')
  const { calendarViews } = useCalendarRootContext()
  const { view, visibleMonth, setVisibleMonth } = useCalendarContext()
  const { ref: gridRef, focusCell } = useGridFocus()

  if (view !== 'month' || !calendarViews.includes('month')) return null

  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const cell = (event.target as HTMLElement).closest<HTMLElement>('[data-date]')
    if (!cell) return
    const from = dayjs(cell.dataset.date)
    const column = from.month() % COLUMNS
    const deltas: Record<string, number | undefined> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -COLUMNS,
      ArrowDown: COLUMNS,
      Home: -column,
      End: COLUMNS - 1 - column,
      PageUp: -12,
      PageDown: 12,
    }
    const delta = deltas[event.key]
    if (delta === undefined) return

    event.preventDefault()
    const to = from.add(delta, 'month')
    // the visible month doubles as the roving cursor of this grid
    setVisibleMonth(to)
    focusCell(to.format('YYYY-MM'))
  }

  return (
    <Div
      themeKey="Calendar"
      slot="monthGrid"
      base={{ display: 'grid', gridTemplateColumns: `repeat(${COLUMNS}, 1fr)` }}
      role="grid"
      aria-label={String(visibleMonth.year())}
      {...rest}
      ref={mergeRefs(ref, gridRef)}
      onKeyDown={composeEventHandlers(onKeyDown, move)}
    >
      {Array.from({ length: 12 / COLUMNS }, (_, row) => (
        <Div key={row} role="row" style={{ display: 'contents' }}>
          {Array.from({ length: COLUMNS }, (_, column) => {
            const month = row * COLUMNS + column
            return renderMonth ? (
              <Fragment key={month}>{renderMonth(month)}</Fragment>
            ) : (
              <CalendarMonth key={month} month={month} />
            )
          })}
        </Div>
      ))}
    </Div>
  )
}
