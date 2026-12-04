import type { Dayjs } from 'dayjs'

export type Unit = 'year' | 'month' | 'day' | 'hour' | 'minute' | 'second'

export type Section = { start: number; end: number; unit: Unit }

export type RangeSection = Section & { part: 'start' | 'end' }

// longest first, so 'YYYY' wins over 'YY'
const TOKENS: { token: string; unit: Unit }[] = [
  { token: 'YYYY', unit: 'year' },
  { token: 'YY', unit: 'year' },
  { token: 'MM', unit: 'month' },
  { token: 'M', unit: 'month' },
  { token: 'DD', unit: 'day' },
  { token: 'D', unit: 'day' },
  { token: 'HH', unit: 'hour' },
  { token: 'hh', unit: 'hour' },
  { token: 'H', unit: 'hour' },
  { token: 'h', unit: 'hour' },
  { token: 'mm', unit: 'minute' },
  { token: 'm', unit: 'minute' },
  { token: 'ss', unit: 'second' },
  { token: 's', unit: 'second' },
]

export function getSections(format: string, value: string): Section[] {
  const sections: Section[] = []
  let fi = 0
  let vi = 0

  while (fi < format.length) {
    const match = TOKENS.find((t) => format.startsWith(t.token, fi))

    if (!match) {
      fi += 1
      if (vi < value.length) vi += 1
      continue
    }

    const start = vi
    while (vi < value.length && /[0-9]/.test(value[vi])) vi += 1
    // placeholder case (value === "DD.MM.YYYY"): no digits, consume the token width so sections stay aligned
    if (vi === start) vi = Math.min(start + match.token.length, value.length)
    sections.push({ start, end: vi, unit: match.unit })
    fi += match.token.length
  }

  return sections
}

export function sectionAtCaret<T extends Section>(sections: T[], caret: number): T | null {
  if (!sections.length) return null
  return sections.find((s) => caret >= s.start && caret <= s.end) ?? sections[sections.length - 1]
}

export function getRangeSections(format: string, separator: string, value: string): RangeSection[] {
  const sepIndex = value.indexOf(separator)
  const startText = sepIndex === -1 ? value : value.slice(0, sepIndex)
  const endText = sepIndex === -1 ? '' : value.slice(sepIndex + separator.length)
  const endOffset = sepIndex === -1 ? value.length : sepIndex + separator.length

  return [
    ...getSections(format, startText).map((s) => ({ ...s, part: 'start' as const })),
    ...getSections(format, endText).map((s) => ({
      ...s,
      part: 'end' as const,
      start: s.start + endOffset,
      end: s.end + endOffset,
    })),
  ]
}

export function stepValue(value: Dayjs, unit: Unit, delta: number): Dayjs {
  return value.add(delta, unit)
}
