export function sanitize(raw: string, opts: { negative: boolean; integer: boolean; keepComma: boolean }) {
  let out = ''
  let separated = false
  for (const ch of raw) {
    if (ch >= '0' && ch <= '9') out += ch
    else if (ch === '-') {
      if (opts.negative && out === '') out += ch
    } else if ((ch === '.' || ch === ',') && !opts.integer && !separated) {
      separated = true
      out += opts.keepComma ? ch : '.'
    }
  }
  return out
}

export function parse(text: string) {
  const n = Number(text.replace(',', '.'))
  return text === '' || Number.isNaN(n) ? null : n
}

export function format(value: number | null, precision: number | undefined, comma: boolean) {
  if (value === null) return ''
  const text = precision === undefined ? String(value) : value.toFixed(precision)
  return comma ? text.replace('.', ',') : text
}

export function clamp(n: number, min = -Infinity, max = Infinity) {
  return Math.min(Math.max(n, min), max)
}

export function decimals(n: number) {
  return (String(n).split('.')[1] ?? '').length
}
