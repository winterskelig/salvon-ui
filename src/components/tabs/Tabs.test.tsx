import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Tabs, type TabsRootProps } from '.'

function Example(props: TabsRootProps) {
  return (
    <Tabs.Root defaultValue="a" {...props}>
      <Tabs.List>
        <Tabs.Tab value="a">A</Tabs.Tab>
        <Tabs.Tab value="b" disabled>
          B
        </Tabs.Tab>
        <Tabs.Tab value="c">C</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="a">Panel A</Tabs.Panel>
      <Tabs.Panel value="b">Panel B</Tabs.Panel>
      <Tabs.Panel value="c" keepMounted>
        Panel C
      </Tabs.Panel>
    </Tabs.Root>
  )
}

test('wires aria between tabs and panels', () => {
  render(<Example />)
  const a = screen.getByRole('tab', { name: 'A' })
  const panel = screen.getByRole('tabpanel')

  expect(screen.getByRole('tablist').getAttribute('aria-orientation')).toBe('horizontal')
  expect(a.getAttribute('aria-selected')).toBe('true')
  expect(a.hasAttribute('data-selected')).toBe(true)
  expect(a.getAttribute('aria-controls')).toBe(panel.id)
  expect(panel.getAttribute('aria-labelledby')).toBe(a.id)
  expect(panel.textContent).toBe('Panel A')
  expect(screen.queryByText('Panel B')).toBeNull()
  expect(screen.getByText('Panel C').hidden).toBe(true)
})

test('arrow keys move focus, skip disabled, loop and activate', async () => {
  const onValueChange = vi.fn()
  render(<Example onValueChange={onValueChange} />)
  const a = screen.getByRole('tab', { name: 'A' })
  const c = screen.getByRole('tab', { name: 'C' })

  await userEvent.tab()
  expect(document.activeElement).toBe(a)

  await userEvent.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(c)
  expect(onValueChange).toHaveBeenLastCalledWith('c')
  expect(screen.getByRole('tabpanel').textContent).toBe('Panel C')

  await userEvent.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(a)

  await userEvent.keyboard('{End}')
  expect(document.activeElement).toBe(c)
  await userEvent.keyboard('{Home}')
  expect(document.activeElement).toBe(a)

  await userEvent.keyboard('{ArrowDown}')
  expect(document.activeElement).toBe(a)
})

test('selected tab is the single tab stop', async () => {
  render(<Example defaultValue="c" />)

  expect(screen.getAllByRole('tab').map((tab) => tab.tabIndex)).toEqual([-1, -1, 0])

  await userEvent.click(screen.getByRole('tab', { name: 'A' }))
  expect(screen.getAllByRole('tab').map((tab) => tab.tabIndex)).toEqual([0, -1, -1])
})

test('vertical orientation uses up and down', async () => {
  render(<Example orientation="vertical" />)

  await userEvent.tab()
  await userEvent.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'A' }))

  await userEvent.keyboard('{ArrowUp}')
  expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'C' }))
  expect(screen.getByRole('tablist').getAttribute('data-orientation')).toBe('vertical')
})

test('controlled value does not change on its own', async () => {
  const onValueChange = vi.fn()
  render(<Example value="a" onValueChange={onValueChange} />)

  await userEvent.click(screen.getByRole('tab', { name: 'C' }))
  expect(onValueChange).toHaveBeenCalledWith('c')
  expect(screen.getByRole('tab', { name: 'A' }).getAttribute('aria-selected')).toBe('true')
})

test('first enabled tab is selected when no value is given', async () => {
  const onValueChange = vi.fn()
  render(
    <Tabs.Root onValueChange={onValueChange}>
      <Tabs.Panel value="a">Panel A</Tabs.Panel>
      <Tabs.List>
        <Tabs.Tab value="a" disabled>
          A
        </Tabs.Tab>
        <Tabs.Tab value="b">B</Tabs.Tab>
        <Tabs.Tab value="c">C</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="b">Panel B</Tabs.Panel>
      <Tabs.Panel value="c">Panel C</Tabs.Panel>
    </Tabs.Root>,
  )

  expect(screen.getByRole('tab', { name: 'B' }).getAttribute('aria-selected')).toBe('true')
  expect(screen.getAllByRole('tab').map((tab) => tab.tabIndex)).toEqual([-1, 0, -1])
  expect(screen.getByRole('tabpanel').textContent).toBe('Panel B')
  expect(onValueChange).not.toHaveBeenCalled()

  await userEvent.click(screen.getByRole('tab', { name: 'C' }))
  expect(screen.getByRole('tabpanel').textContent).toBe('Panel C')
  expect(onValueChange).toHaveBeenCalledWith('c')
})

test('default selection is in the server markup and works for panels before the list', async () => {
  const { renderToString } = await import('react-dom/server')
  const html = renderToString(
    <Tabs.Root>
      <Tabs.List>
        <Tabs.Tab value="a">A</Tabs.Tab>
        <Tabs.Tab value="b">B</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="a">Panel A</Tabs.Panel>
      <Tabs.Panel value="b">Panel B</Tabs.Panel>
    </Tabs.Root>,
  )
  expect(html).toContain('Panel A')
  expect(html).not.toContain('Panel B')

  render(
    <Tabs.Root>
      <Tabs.Panel value="a">Panel A</Tabs.Panel>
      <Tabs.List>
        <Tabs.Tab value="a">A</Tabs.Tab>
      </Tabs.List>
    </Tabs.Root>,
  )
  expect(screen.getByRole('tabpanel').textContent).toBe('Panel A')
})
