import {
  type ReactNode,
  type SyntheticEvent,
  useDeferredValue,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useControllableState } from '../../hook/use-controllable-state'
import { useProps } from '../../system'
import { SelectContext, type SelectMove, createHighlight } from './context'

export type SelectOption<T extends string | number = string | number> = {
  value: T
  label: string | number
  disabled?: boolean
}

export type SelectChangeReason = 'selectOption' | 'removeOption' | 'createOption' | 'clear' | 'blur'

export type SelectChangeContext<T extends string | number = string | number> = {
  event: SyntheticEvent
  reason: SelectChangeReason
  details?: { option: SelectOption<T> }
}

type ValueProps<T extends string | number> =
  | {
      multiple: true
      value?: T[] | null
      defaultValue?: T[]
      onValueChange?: (value: T[], options: SelectOption<T>[], context: SelectChangeContext<T>) => void
    }
  | {
      multiple?: false
      value?: T | null
      defaultValue?: T | null
      onValueChange?: (value: T | null, option: SelectOption<T> | null, context: SelectChangeContext<T>) => void
    }

export type SelectRootProps<T extends string | number = string | number> = ValueProps<T> & {
  options: SelectOption<T>[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  onSearchChange?: (query: string) => void
  filter?: boolean
  disabled?: boolean
  error?: boolean
  loading?: boolean
  clearable?: boolean
  closeOnSelect?: boolean
  freeSolo?: boolean
  maxOptions?: number
  children?: ReactNode
}

function fold(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
}

export default function SelectRoot<T extends string | number = string | number>(props: SelectRootProps<T>) {
  const {
    options,
    multiple = false,
    value,
    defaultValue,
    onValueChange,
    open,
    defaultOpen = false,
    onOpenChange,
    onSearchChange,
    filter = true,
    disabled = false,
    error = false,
    loading = false,
    clearable = true,
    closeOnSelect = !multiple,
    freeSolo = false,
    maxOptions,
    children,
  } = useProps('Select', props)
  const [current, setCurrent] = useControllableState<T | T[] | null>({ value, defaultValue: defaultValue ?? null })
  const [isOpen, setOpen] = useControllableState({ value: open, defaultValue: defaultOpen, onChange: onOpenChange })
  const [search, setSearch] = useState<string | null>(null)
  const [focused, setFocused] = useState(false)
  const [tagged, setTagged] = useState(false)
  const [highlight] = useState(createHighlight)
  const controlRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = useId()
  const emit = onValueChange as ((value: any, option: any, context: SelectChangeContext<T>) => void) | undefined

  const byValue = useMemo(() => new Map(options.map((option) => [option.value, option])), [options])
  const selected = useMemo<SelectOption<T>[]>(() => {
    const values = Array.isArray(current) ? current : current === null || current === '' ? [] : [current]
    return values.flatMap((v) => byValue.get(v) ?? (freeSolo ? [{ value: v, label: v }] : []))
  }, [current, byValue, freeSolo])
  const chosen = useMemo(() => new Set(selected.map((option) => option.value)), [selected])

  const labels = useMemo(() => options.map((option) => fold(String(option.label))), [options])
  const query = useDeferredValue(search ?? '')
  const filtered = useMemo(() => {
    const needle = fold(query)
    return filter && needle ? options.filter((_, index) => labels[index].includes(needle)) : options
  }, [options, labels, query, filter])
  const indexOf = useMemo(() => new Map(filtered.map((option, index) => [option.value, index])), [filtered])

  const text = search ?? (multiple || tagged || !selected.length ? '' : String(selected[0].label))
  const full = multiple && !!maxOptions && selected.length >= maxOptions
  const isDisabled = (option: SelectOption<T>) => disabled || !!option.disabled || (full && !chosen.has(option.value))

  useLayoutEffect(() => {
    const active = highlight.get()
    if (active !== null && !indexOf.has(active as T)) highlight.set(null)
  }, [indexOf, highlight])

  function commit(next: SelectOption<T>[], context: SelectChangeContext<T>) {
    const values = next.map((option) => option.value)
    setCurrent(multiple ? values : (values[0] ?? null))
    if (multiple) emit?.(values, next, context)
    else emit?.(values[0] ?? null, next[0] ?? null, context)
  }

  function setQuery(next: string | null) {
    if ((next ?? '') !== (search ?? '')) onSearchChange?.(next ?? '')
    setSearch(next)
  }

  function show() {
    if (isOpen || disabled) return
    const only = multiple ? undefined : selected[0]
    highlight.set(only && indexOf.has(only.value) && !isDisabled(only) ? only.value : null)
    setOpen(true)
  }

  function hide() {
    if (isOpen) setOpen(false)
  }

  function move(to: SelectMove) {
    const enabled = filtered.filter((option) => !isDisabled(option))
    if (!enabled.length) return
    const last = enabled.length - 1
    const at = enabled.findIndex((option) => option.value === highlight.get())
    const index =
      to === 'first' ? 0 : to === 'last' ? last : to === 'next' ? (at === last ? 0 : at + 1) : at <= 0 ? last : at - 1
    highlight.set(enabled[index].value)
  }

  function remove(option: SelectOption<T>, event: SyntheticEvent) {
    commit(
      selected.filter((o) => o.value !== option.value),
      { event, reason: 'removeOption', details: { option } },
    )
  }

  function select(option: SelectOption<T>, event: SyntheticEvent) {
    if (isDisabled(option)) return
    if (multiple && chosen.has(option.value)) remove(option, event)
    else if (!chosen.has(option.value))
      commit(multiple ? [...selected, option] : [option], { event, reason: 'selectOption', details: { option } })
    setQuery(null)
    if (closeOnSelect) hide()
  }

  function clear(event: SyntheticEvent) {
    if (selected.length) commit([], { event, reason: 'clear' })
    setQuery(null)
  }

  function create(event: SyntheticEvent, reason: 'createOption' | 'blur') {
    if (!freeSolo || !search || full) return false
    const option = { value: search as T, label: search }
    if (!chosen.has(option.value))
      commit(multiple ? [...selected, option] : [option], { event, reason, details: { option } })
    setQuery(null)
    return true
  }

  return (
    <SelectContext
      value={{
        multiple,
        disabled,
        error,
        loading,
        clearable,
        freeSolo,
        open: isOpen,
        focused,
        tagged,
        text,
        selected,
        filtered,
        indexOf,
        highlight,
        listId,
        controlRef,
        inputRef,
        isSelected: (option) => chosen.has(option.value),
        isDisabled,
        show,
        hide,
        move,
        setQuery,
        setFocused,
        setTagged,
        select,
        remove,
        clear,
        create,
      }}
    >
      {children}
    </SelectContext>
  )
}
