import dayjs, { type Dayjs } from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import { useId, useRef, useState } from 'react'
import { useControllableState } from '../../../hook/use-controllable-state'
import { Div, type DivProps, useProps } from '../../../system'
import { mergeRefs } from '../../../utils/merge-refs'
import { getSections, sectionAtCaret, stepValue } from '../section-step'
import { PickerInputContext, PickerInputValueContext } from './context'

dayjs.extend(customParseFormat)

export type PickerInputRootState = {
  open: boolean
  disabled: boolean
}

export type PickerInputRootProps = Omit<DivProps<'div', PickerInputRootState>, 'defaultValue'> & {
  value?: Dayjs | null
  defaultValue?: Dayjs | null
  onValueChange?: (value: Dayjs | null, formattedValue: string) => void
  onApply?: (value: Dayjs | null) => void
  onClear?: () => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  locale?: string
  displayFormat?: string
  disabled?: boolean
}

export default function PickerInputRoot(props: PickerInputRootProps) {
  const {
    value,
    defaultValue = null,
    onValueChange,
    onApply,
    onClear,
    open,
    defaultOpen = false,
    onOpenChange,
    locale = dayjs.locale(),
    displayFormat = 'DD.MM.YYYY',
    disabled = false,
    ref,
    ...rest
  } = useProps('PickerInput', props)
  const format = (date: Dayjs | null) => (date ? date.locale(locale).format(displayFormat) : '')
  const [current, commit] = useControllableState<Dayjs | null>({
    value,
    defaultValue,
    onChange: (next) => onValueChange?.(next, format(next)),
  })
  const [isOpen, setOpen] = useControllableState({ value: open, defaultValue: defaultOpen, onChange: onOpenChange })
  // null = not typing, the input mirrors the committed value
  const [draft, setDraft] = useState<string | null>(null)
  const anchorRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const pendingSelection = useRef<[number, number] | null>(null)
  const popupId = useId()

  const commitDraft = (raw: string) => {
    const trimmed = raw.trim()
    const parsed = dayjs(trimmed, displayFormat, true)
    if (!trimmed) commit(null)
    // time units the format does not show are kept from the current value; invalid input reverts to it
    else if (parsed.isValid()) {
      const shown = displayFormat.replace(/\[[^\]]*\]/g, '')
      const unit = (name: 'hour' | 'minute' | 'second', token: RegExp) =>
        current && !token.test(shown) ? current.get(name) : parsed.get(name)
      commit(parsed.hour(unit('hour', /[Hh]/)).minute(unit('minute', /m/)).second(unit('second', /s/)))
    }
    setDraft(null)
  }

  const stepSection = (caret: number, delta: 1 | -1) => {
    const base = current ?? dayjs().startOf('day')
    const sections = getSections(displayFormat, format(base))
    const section = sectionAtCaret(sections, caret)
    if (!section) return
    const next = stepValue(base, section.unit, delta)
    // re-measured on the stepped value, a section may change width (9 -> 10)
    const target = getSections(displayFormat, format(next))[sections.indexOf(section)] ?? section
    pendingSelection.current = [target.start, target.end]
    setDraft(null)
    commit(next)
  }

  return (
    <PickerInputContext
      value={{
        themeKey: 'PickerInput',
        open: isOpen,
        setOpen,
        disabled,
        hasValue: !!current,
        text: draft ?? format(current),
        placeholder: displayFormat,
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
          commit(null)
          onClear?.()
        },
      }}
    >
      <PickerInputValueContext
        value={{
          value: current,
          onValueChange: (next) => {
            setDraft(null)
            commit(next)
          },
          onApply: (next) => {
            onApply?.(next)
            setOpen(false)
          },
          onClear: () => {
            onClear?.()
            setOpen(false)
          },
        }}
      >
        <Div
          themeKey="PickerInput"
          state={{ open: isOpen, disabled }}
          role="group"
          {...rest}
          ref={mergeRefs(ref, anchorRef)}
        />
      </PickerInputValueContext>
    </PickerInputContext>
  )
}
