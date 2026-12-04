import { render, screen } from '@testing-library/react'
import { ThemeProvider, createTheme } from '../../system'
import { Card } from '.'

test('renders parts and exposes variants as data attributes', () => {
  render(
    <Card.Root elevation={2} data-testid="card">
      <Card.Header>Title</Card.Header>
      <Card.Content>Body</Card.Content>
      <Card.Footer>Actions</Card.Footer>
    </Card.Root>,
  )
  const card = screen.getByTestId('card')

  expect(card.getAttribute('data-elevation')).toBe('2')
  expect(card.hasAttribute('data-blank')).toBe(false)
  expect(card.textContent).toBe('TitleBodyActions')
})

test('blank drops the elevation', () => {
  render(<Card.Root blank elevation={2} data-testid="card" />)
  const card = screen.getByTestId('card')

  expect(card.hasAttribute('data-blank')).toBe(true)
  expect(card.getAttribute('data-elevation')).toBe('0')
})

test('theme supplies root defaults and slot props', () => {
  const theme = createTheme({
    components: {
      Card: {
        defaultProps: { elevation: 1 },
        slotProps: { header: { role: 'heading' } },
        styles: { content: { padding: 8 } },
      },
    },
  })
  render(
    <ThemeProvider theme={theme}>
      <Card.Root data-testid="card">
        <Card.Header>Title</Card.Header>
        <Card.Content>Body</Card.Content>
      </Card.Root>
    </ThemeProvider>,
  )

  expect(screen.getByTestId('card').getAttribute('data-elevation')).toBe('1')
  expect(screen.getByRole('heading').textContent).toBe('Title')
  expect(getComputedStyle(screen.getByText('Body')).padding).toBe('8px')
})
