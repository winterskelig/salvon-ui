import { render, screen } from '@testing-library/react'
import App from './App'
import { groups } from './demos'

test('renders every demo', () => {
  render(<App />)
  for (const group of groups) {
    for (const demo of group.demos) expect(document.getElementById(demo.id), demo.id).not.toBeNull()
  }
  expect(screen.getByRole('heading', { name: 'Components' })).toBeTruthy()
})
