import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Accordion, type AccordionRootProps } from '.'

function Example(props: AccordionRootProps) {
  return (
    <Accordion.Root {...props}>
      {['one', 'two', 'three'].map((value) => (
        <Accordion.Item key={value} value={value} disabled={value === 'two'}>
          <Accordion.Header>
            <Accordion.Trigger>{value}</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel>
            panel {value} <input aria-label={`input ${value}`} />
          </Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  )
}

const open = () =>
  screen
    .getAllByRole('button')
    .filter((btn) => btn.getAttribute('aria-expanded') === 'true')
    .map((btn) => btn.textContent)

test('single mode opens one item at a time and collapses', async () => {
  const onValueChange = vi.fn()
  render(<Example defaultValue={['one']} onValueChange={onValueChange} />)
  const one = screen.getByRole('button', { name: 'one' })
  const region = screen.getByRole('region')

  expect(one.getAttribute('aria-controls')).toBe(region.id)
  expect(region.getAttribute('aria-labelledby')).toBe(one.id)
  expect(one.parentElement!.tagName).toBe('H3')
  expect(one.hasAttribute('data-open')).toBe(true)

  await userEvent.click(screen.getByRole('button', { name: 'three' }))
  expect(open()).toEqual(['three'])
  expect(onValueChange).toHaveBeenLastCalledWith(['three'])

  await userEvent.click(screen.getByRole('button', { name: 'three' }))
  expect(open()).toEqual([])
  expect(screen.queryByRole('region')).toBeNull()
})

test('multiple mode keeps several items open', async () => {
  render(<Example multiple defaultValue={['one']} />)

  await userEvent.click(screen.getByRole('button', { name: 'three' }))
  expect(open()).toEqual(['one', 'three'])
})

test('arrow keys move between enabled triggers, all stay tabbable', async () => {
  render(<Example defaultValue={['three']} />)
  const one = screen.getByRole('button', { name: 'one' })
  const three = screen.getByRole('button', { name: 'three' })

  expect(one.hasAttribute('tabindex')).toBe(false)
  expect(three.hasAttribute('tabindex')).toBe(false)

  await userEvent.tab()
  expect(document.activeElement).toBe(one)
  await userEvent.keyboard('{ArrowDown}')
  expect(document.activeElement).toBe(three)
  await userEvent.keyboard('{ArrowDown}')
  expect(document.activeElement).toBe(one)
  await userEvent.keyboard('{End}')
  expect(document.activeElement).toBe(three)
  await userEvent.keyboard('{Enter}')
  expect(open()).toEqual([])

  await userEvent.keyboard('{Enter}')
  await userEvent.tab()
  expect(document.activeElement).toBe(screen.getByLabelText('input three'))
  await userEvent.keyboard('{Home}')
  expect(document.activeElement).toBe(screen.getByLabelText('input three'))
})

test('disabled root disables every trigger', async () => {
  render(<Example disabled />)

  await userEvent.click(screen.getByRole('button', { name: 'one' }))
  expect(open()).toEqual([])
  expect(screen.getAllByRole('button').every((btn) => (btn as HTMLButtonElement).disabled)).toBe(true)
})

test('nested accordion keeps its own arrow navigation', async () => {
  render(
    <Accordion.Root defaultValue={['outer']}>
      <Accordion.Item value="outer">
        <Accordion.Header>
          <Accordion.Trigger>outer</Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Panel>
          <Example />
        </Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item value="last">
        <Accordion.Header>
          <Accordion.Trigger>last</Accordion.Trigger>
        </Accordion.Header>
      </Accordion.Item>
    </Accordion.Root>,
  )

  screen.getByRole('button', { name: 'outer' }).focus()
  await userEvent.keyboard('{ArrowDown}')
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'last' }))

  screen.getByRole('button', { name: 'one' }).focus()
  await userEvent.keyboard('{ArrowUp}')
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'three' }))
})
