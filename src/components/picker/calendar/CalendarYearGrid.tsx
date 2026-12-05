import { Fragment, type KeyboardEvent, type ReactNode } from 'react'
import { Div, type DivProps, useProps } from '../../../system'
import { composeEventHandlers } from '../../../utils/compose-event-handlers'
import { mergeRefs } from '../../../utils/merge-refs'
import { YEARS_PER_PAGE } from '../utils'
import CalendarYear from './CalendarYear'
import { useCalendarContext, useCalendarRootContext } from './context'
import { useGridFocus } from './use-grid-focus'

const COLUMNS = 4

export type CalendarYearGridProps = DivProps<'div'> & {
  renderYear?: (year: number) => ReactNode
}

export default function CalendarYearGrid(props: CalendarYearGridProps) {
  const { renderYear, ref, onKeyDown, ...rest } = useProps('Calendar', props, 'yearGrid')
  const { calendarViews } = useCalendarRootContext()
  const { view, visibleMonth, setVisibleMonth } = useCalendarContext()
  const { ref: gridRef, focusCell } = useGridFocus()

  if (view !== 'year' || !calendarViews.includes('year')) return null

  const pageStart = visibleMonth.year() - (visibleMonth.year() % YEARS_PER_PAGE)

  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const cell = (event.target as HTMLElement).closest<HTMLElement>('[data-date]')
    if (!cell) return
    const from = Number(cell.dataset.date)
    const column = (from - pageStart) % COLUMNS
    const deltas: Record<string, number | undefined> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -COLUMNS,
      ArrowDown: COLUMNS,
      Home: -column,
      End: COLUMNS - 1 - column,
      PageUp: -YEARS_PER_PAGE,
      PageDown: YEARS_PER_PAGE,
    }
    const delta = deltas[event.key]
    if (delta === undefined) return

    event.preventDefault()
    // the visible year doubles as the roving cursor of this grid
    setVisibleMonth(visibleMonth.year(from + delta))
    focusCell(String(from + delta))
  }

  return (
    <Div
      themeKey="Calendar"
      slot="yearGrid"
      base={{ display: 'grid', gridTemplateColumns: `repeat(${COLUMNS}, 1fr)` }}
      role="grid"
      aria-label={`${pageStart} – ${pageStart + YEARS_PER_PAGE - 1}`}
      {...rest}
      ref={mergeRefs(ref, gridRef)}
      onKeyDown={composeEventHandlers(onKeyDown, move)}
    >
      {Array.from({ length: YEARS_PER_PAGE / COLUMNS }, (_, row) => (
        <Div key={row} role="row" style={{ display: 'contents' }}>
          {Array.from({ length: COLUMNS }, (_, column) => {
            const year = pageStart + row * COLUMNS + column
            return renderYear ? (
              <Fragment key={year}>{renderYear(year)}</Fragment>
            ) : (
              <CalendarYear key={year} year={year} />
            )
          })}
        </Div>
      ))}
    </Div>
  )
}
