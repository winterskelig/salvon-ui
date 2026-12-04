import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '.'

test('clicks and exposes disabled state', async () => {
  const onClick = vi.fn()
  const { rerender } = render(<Button onClick={onClick}>Save</Button>)
  const btn = screen.getByRole('button', { name: 'Save' })

  await userEvent.click(btn)
  expect(onClick).toHaveBeenCalledTimes(1)
  expect(btn.getAttribute('type')).toBe('button')
  expect(btn.hasAttribute('data-disabled')).toBe(false)

  rerender(
    <Button onClick={onClick} disabled>
      Save
    </Button>,
  )
  await userEvent.click(btn)
  expect(onClick).toHaveBeenCalledTimes(1)
  expect(btn.hasAttribute('data-disabled')).toBe(true)
})

test('loading blocks clicks and form submit, stays focusable', async () => {
  const onClick = vi.fn()
  const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault())
  render(
    <form onSubmit={onSubmit}>
      <Button type="submit" loading onClick={onClick}>
        Save
      </Button>
    </form>,
  )
  const btn = screen.getByRole('button', { name: 'Save' })

  expect(btn.getAttribute('aria-busy')).toBe('true')
  expect(btn.getAttribute('aria-disabled')).toBe('true')
  expect(btn.hasAttribute('data-loading')).toBe(true)

  await userEvent.click(btn)
  await userEvent.keyboard('{Enter}')
  expect(document.activeElement).toBe(btn)
  expect(onClick).not.toHaveBeenCalled()
  expect(onSubmit).not.toHaveBeenCalled()
})

test('callable children replace the rendered element', () => {
  render(<Button loading>{(props, state) => <a {...props}>{state.loading ? 'busy' : 'idle'}</a>}</Button>)

  expect(screen.getByText('busy').tagName).toBe('A')
})
