import { createTheme } from './theme'

test('emits tokens as css variables and modes as attribute selectors', () => {
  const theme = createTheme({
    tokens: { color: { bg: '#fff', text: '#111' }, radius: { md: '6px' } },
    modes: { light: {}, dark: { color: { bg: '#111' } }, 'high-contrast': { color: { text: '#000' } } },
    defaultMode: 'light',
  })

  expect(theme.vars.color.bg).toBe('var(--sv-color-bg)')
  expect(theme.modes).toEqual(['light', 'dark', 'high-contrast'])
  expect(theme.globalStyles).toEqual({
    ':root': { '--sv-color-bg': '#fff', '--sv-color-text': '#111', '--sv-radius-md': '6px' },
    '[data-sv-mode="light"]': {},
    '[data-sv-mode="dark"]': { '--sv-color-bg': '#111' },
    '[data-sv-mode="high-contrast"]': { '--sv-color-text': '#000' },
  })
})
