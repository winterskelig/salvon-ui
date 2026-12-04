import { createContext, useContext } from 'react'

export function createStrictContext<T>(name: string) {
  const Context = createContext<T | null>(null)

  function useStrictContext() {
    const value = useContext(Context)
    if (value === null) throw new Error(`${name} parts must be rendered inside <${name}.Root>`)
    return value
  }

  return [Context, useStrictContext] as const
}
