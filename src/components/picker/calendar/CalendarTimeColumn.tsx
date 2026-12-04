import dayjs from 'dayjs'
import { useLayoutEffect, useRef, useState } from 'react'
import { Div, type DivProps, useProps } from '../../../system'
import type { RangeEndpoint } from '../types'
import { CalendarTimeColumnContext, CalendarTimeStepContext, useCalendarRootContext } from './context'

const VIEW = { hour: 'hours', minute: 'minutes', second: 'seconds', meridiem: 'hours' } as const

export type CalendarTimeColumnUnit = keyof typeof VIEW

export type CalendarTimeColumnState = {
  unit: CalendarTimeColumnUnit
  disabled: boolean
  focused: boolean
}

export type CalendarTimeColumnProps = DivProps<'div', CalendarTimeColumnState> & {
  unit: CalendarTimeColumnUnit
  endpoint?: RangeEndpoint
}

export default function CalendarTimeColumn(props: CalendarTimeColumnProps) {
  const { unit, endpoint = 'start', ...rest } = useProps('Calendar', props, 'timeColumn')
  const { timeViews, hourCycle, time } = useCalendarRootContext()
  const { value, disabled, onChange } = time(endpoint)
  const is12h = hourCycle === 12
  const hour12 = unit === 'hour' && is12h
  const base = value ?? dayjs().startOf('day')
  const isPm = base.hour() >= 12
  const max = unit === 'hour' ? 24 : 60
  const current = unit === 'meridiem' ? 0 : base.get(unit)
  const text =
    unit === 'meridiem' ? (isPm ? 'PM' : 'AM') : String(hour12 ? current % 12 || 12 : current).padStart(2, '0')

  const inputRef = useRef<HTMLInputElement>(null)
  // decoupled from the value while typing, so a partial entry ("1") is not clobbered by the padded value ("01")
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [focused, setFocused] = useState(false)

  const step = (direction: 1 | -1) => {
    inputRef.current?.focus()
    setEditing(false)
    onChange(
      unit === 'meridiem' ? base.hour((base.hour() + 12) % 24) : base.set(unit, (current + direction + max) % max),
    )
  }

  const type = (raw: string) => {
    if (unit === 'meridiem') return
    setEditing(true)
    const digits = raw.replace(/\D/g, '').slice(-2)
    if (digits === '') return setDraft('')
    const typed = parseInt(digits, 10)
    if (typed > (hour12 ? 12 : max - 1)) return
    setDraft(digits)
    onChange(base.set(unit, hour12 ? (typed % 12) + (isPm ? 12 : 0) : typed))
  }

  const stepRef = useRef(step)
  stepRef.current = step
  // React registers wheel listeners as passive, preventDefault needs a native one
  useLayoutEffect(() => {
    const input = inputRef.current
    if (!input || !focused || disabled) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      stepRef.current(event.deltaY < 0 ? 1 : -1)
    }
    input.addEventListener('wheel', onWheel, { passive: false })
    return () => input.removeEventListener('wheel', onWheel)
  }, [focused, disabled])

  if (!timeViews.includes(VIEW[unit]) || (unit === 'meridiem' && !is12h)) return null

  return (
    <CalendarTimeColumnContext
      value={{
        inputRef,
        text: editing ? draft : text,
        label: unit,
        disabled,
        readOnly: unit === 'meridiem',
        focus: () => {
          setEditing(true)
          setDraft(text)
          setFocused(true)
        },
        blur: () => {
          setEditing(false)
          setFocused(false)
        },
        type,
      }}
    >
      <CalendarTimeStepContext value={{ step, disabled }}>
        <Div themeKey="Calendar" slot="timeColumn" state={{ unit, disabled, focused }} role="group" {...rest} />
      </CalendarTimeStepContext>
    </CalendarTimeColumnContext>
  )
}
