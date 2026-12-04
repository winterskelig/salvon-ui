import dayjs, { type Dayjs } from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import { useId, useRef, useState } from 'react'
import { useControllableState } from '../../../hook/use-controllable-state'
import { Div, type DivProps, useProps } from '../../../system'
import { mergeRefs } from '../../../utils/merge-refs'
import { PickerInputContext } from '../picker-input/context'
import { getRangeSections, sectionAtCaret, stepValue } from '../section-step'
import type { DateRange } from '../types'
import { EMPTY_RANGE } from '../utils'
import { RangePickerInputValueContext } from './context'

dayjs.extend(customParseFormat)

export type RangePickerInputRootState = {
  open: boolean
  disabled: boolean
}

export type RangePickerInputRootProps = Omit<DivProps<'div', RangePickerInputRootState>, 'defaultValue'> & {
  value?: DateRange | null
  defaultValue?: DateRange | null
  onValueChange?: (value: DateRange, formattedValue: { start: string; end: string }) => void
  onApply?: (value: DateRange, auto?: boolean) => void
  onClear?: () => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  locale?: string
  displayFormat?: string
  separator?: string
  disabled?: boolean
}

export default function RangePickerInputRoot(props: RangePickerInputRootProps) {
  const {
    value,
    defaultValue,
    onValueChange,
    onApply,
    onClear,
    open,
    defaultOpen = false,
    onOpenChange,
    locale = dayjs.locale(),
    displayFormat = 'DD.MM.YYYY',
    separator = ' - ',
    disabled = false,
    ref,
    ...rest
  } = useProps('RangePickerInput', props)
  const format = (date: Dayjs | null) => (date ? date.locale(locale).format(displayFormat) : '')
  // an unset endpoint shows the format as its mask
  const formatRange = (range: DateRange) =>
    [format(range.start) || displayFormat, format(range.end) || displayFormat].join(separator)
  const [current, commit] = useControllableState<DateRange>({
    value: value === null ? EMPTY_RANGE : value,
    defaultValue: defaultValue ?? EMPTY_RANGE,
    onChange: (next) => onValueChange?.(next, { start: format(next.start), end: format(next.end) }),
  })
  const [isOpen, setOpen] = useControllableState({ value: open, defaultValue: defaultOpen, onChange: onOpenChange })
  // null = not typing, the input mirrors the committed value
  const [draft, setDraft] = useState<string | null>(null)
  const anchorRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const pendingSelection = useRef<[number, number] | null>(null)
  const popupId = useId()
  const hasValue = !!(current.start || current.end)

  const ordered = (range: DateRange): DateRange =>
    range.start && range.end && range.end.isBefore(range.start, 'day') ? { start: range.end, end: range.start } : range

  // null = cleared, undefined = invalid (the old endpoint stays)
  const parseEndpoint = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || trimmed === displayFormat) return null
    const parsed = dayjs(trimmed, displayFormat, true)
    return parsed.isValid() ? parsed : undefined
  }

  const commitDraft = (raw: string) => {
    setDraft(null)
    if (!raw.trim()) return commit(EMPTY_RANGE)
    const [startText, ...endText] = raw.split(separator)
    const start = parseEndpoint(startText)
    const end = parseEndpoint(endText.join(separator))
    commit(ordered({ start: start === undefined ? current.start : start, end: end === undefined ? current.end : end }))
  }

  const stepSection = (caret: number, delta: 1 | -1) => {
    const sections = getRangeSections(displayFormat, separator, formatRange(current))
    const section = sectionAtCaret(sections, caret)
    if (!section) return
    const today = dayjs().startOf('day')
    const next = ordered(
      section.part === 'start'
        ? { start: stepValue(current.start ?? today, section.unit, delta), end: current.end }
        : { start: current.start, end: stepValue(current.end ?? current.start ?? today, section.unit, delta) },
    )
    // re-measured on the stepped value, a section may change width (9 -> 10)
    const target = getRangeSections(displayFormat, separator, formatRange(next))[sections.indexOf(section)] ?? section
    pendingSelection.current = [target.start, target.end]
    setDraft(null)
    commit(next)
  }

  return (
    <PickerInputContext
      value={{
        themeKey: 'RangePickerInput',
        open: isOpen,
        setOpen,
        disabled,
        hasValue,
        text: draft ?? (hasValue ? formatRange(current) : ''),
        placeholder: `${displayFormat}${separator}${displayFormat}`,
        locale,
        anchorRef,
        triggerRef,
        popupId,
        pendingSelection,
        setDraft,
        commitDraft,
        stepSection,
        clear: () => {
          setDraft(null)
          commit(EMPTY_RANGE)
          onClear?.()
        },
      }}
    >
      <RangePickerInputValueContext
        value={{
          value: current,
          onValueChange: (next) => {
            setDraft(null)
            commit(next)
          },
          onApply: (next, auto) => {
            onApply?.(next, auto)
            if (!auto) setOpen(false)
          },
          onClear: () => {
            onClear?.()
            setOpen(false)
          },
        }}
      >
        <Div
          themeKey="RangePickerInput"
          state={{ open: isOpen, disabled }}
          role="group"
          {...rest}
          ref={mergeRefs(ref, anchorRef)}
        />
      </RangePickerInputValueContext>
    </PickerInputContext>
  )
}
