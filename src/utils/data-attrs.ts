const names = new Map<string, string>()

function attrName(key: string) {
  let name = names.get(key)
  if (!name) names.set(key, (name = `data-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`))
  return name
}

// { pressed: true, orientation: 'vertical', disabled: false } -> { 'data-pressed': '', 'data-orientation': 'vertical' }
export function dataAttrs(state: object) {
  const attrs: Record<string, string> = {}
  for (const [key, value] of Object.entries(state)) {
    if (value === true) attrs[attrName(key)] = ''
    else if (typeof value === 'string' || typeof value === 'number') attrs[attrName(key)] = String(value)
  }
  return attrs
}
