import path from 'node:path'
import { defineConfig } from 'vitest/config'

const src = (p: string) => path.resolve(import.meta.dirname, '../src', p)

export default defineConfig({
  root: import.meta.dirname,
  resolve: {
    alias: [
      { find: /^@salvon\/ui\/esixs$/, replacement: src('esixs/index.ts') },
      { find: /^@salvon\/ui$/, replacement: src('index.ts') },
    ],
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['**/*.test.tsx'],
  },
})
