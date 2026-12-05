import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import { useLayoutEffect, useRef, useState } from 'react'
import { Div, type DivProps, useProps } from '../../../system'
import { getSections, sectionAtCaret, stepValue } from '../section-step'
import type { RangeEndpoint } from '../types'
import { timeFormat } from '../utils'
import { CalendarTimeContext, CalendarTimeStepContext, useCalendarRootContext } from './context'

dayjs.extend(customParseFormat)

export type CalendarTimeState = {
  disabled: boolean
  focused: boolean
}

export type CalendarTimeProps = DivProps<'div', CalendarTimeState> & {
  endpoint?: RangeEndpoint
}

export default function CalendarTime(props: CalendarTimeProps) {
  const { endpoint = 'start', ...rest } = useProps('Calendar', props, 'time')
  const { timeViews, hourCycle, time } = useCalendarRootContext()
  const { value, disabled, onChange } = time(endpoint)
  const is12h = hourCycle === 12
  const hasMeridiem = is12h && timeViews.includes('hours')
  const format = timeFormat(timeViews, is12h) || 'HH:mm'
  const base = value ?? dayjs().startOf('day')
  const text = base.format(format)
  const isPm = base.hour() >= 12

  const inputRef = useRef<HTMLInputElement>(null)
  // the section the stepper acts on, tracked so the buttons work while focus is not in the input
  const [caret, setCaret] = useState(0)
  const [draft, setDraft] = useState<string | null>(null)
  const [focused, setFocused] = useState(false)

  const pendingSelection = useRef<[number, number] | null>(null)
  useLayoutEffect(() => {
    const selection = pendingSelection.current
    if (selection && inputRef.current) {
      inputRef.current.setSelectionRange(selection[0], selection[1])
      pendingSelection.current = null
    }
  })

  const selectSection = (section: { start: number; end: number }) => {
    setCaret(section.start)
    inputRef.current?.setSelectionRange(section.start, section.end)
  }

  const selectSectionAt = (at: number) => {
    const section = sectionAtCaret(getSections(format, text), at)
    if (section) selectSection(section)
  }

  const moveSection = (direction: 1 | -1) => {
    const sections = getSections(format, text)
    const index = sections.findIndex((s) => caret >= s.start && caret <= s.end)
    const next = sections[Math.min(Math.max(index + direction, 0), sections.length - 1)]
    if (next) selectSection(next)
  }

  const step = (direction: 1 | -1) => {
    const sections = getSections(format, text)
    const section = sectionAtCaret(sections, caret)
    if (!section) return
    const next = stepValue(base, section.unit, direction)
    // re-measured on the stepped value, a section may change width
    const target = getSections(format, next.format(format))[sections.indexOf(section)] ?? section
    pendingSelection.current = [target.start, target.end]
    setDraft(null)
    onChange(next)
  }

  const commitDraft = (raw: string) => {
    const parsed = dayjs(raw.trim(), format, true)
    if (parsed.isValid()) {
      // the 12h input has no AM/PM, so the typed hour keeps the current meridiem
      const hour = hasMeridiem ? (parsed.hour() % 12) + (isPm ? 12 : 0) : parsed.hour()
      onChange(base.hour(hour).minute(parsed.minute()).second(parsed.second()))
    }
    setDraft(null)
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

  if (!timeViews.length) return null

  return (
    <CalendarTimeContext
      value={{
        inputRef,
        text: draft ?? text,
        disabled,
        meridiem: hasMeridiem ? (isPm ? 'pm' : 'am') : null,
        setDraft,
        commitDraft,
        selectSectionAt,
        moveSection,
        setFocused,
        toggleMeridiem: () => onChange(base.hour((base.hour() + 12) % 24)),
      }}
    >
      <CalendarTimeStepContext value={{ step, disabled }}>
        <Div themeKey="Calendar" slot="time" state={{ disabled, focused }} role="group" {...rest} />
      </CalendarTimeStepContext>
    </CalendarTimeContext>
  )
}
