import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { Table, type TableSort, useTable } from '.'

function SelectAll() {
  const { allSelected, someSelected, toggleAll } = useTable()
  return (
    <input
      type="checkbox"
      aria-label="all"
      checked={allSelected}
      data-some={someSelected}
      onChange={toggleAll}
    />
  )
}

function SelectRow({ value }: { value: number }) {
  const { isSelected, toggleSelected } = useTable()
  return (
    <input
      type="checkbox"
      aria-label={`row ${value}`}
      checked={isSelected(value)}
      onChange={() => toggleSelected(value)}
    />
  )
}

test('sort trigger toggles direction and aria-sort, new column starts ascending', async () => {
  render(
    <Table.Root>
      <Table.Head>
        <Table.Row>
          <Table.HeaderCell sortKey="name">
            <Table.SortTrigger>Name</Table.SortTrigger>
          </Table.HeaderCell>
          <Table.HeaderCell sortKey="age">
            <Table.SortTrigger>Age</Table.SortTrigger>
          </Table.HeaderCell>
          <Table.HeaderCell>
            <Table.SortTrigger>Actions</Table.SortTrigger>
          </Table.HeaderCell>
        </Table.Row>
      </Table.Head>
    </Table.Root>,
  )
  const [name, age, actions] = screen.getAllByRole('columnheader')

  expect(name.getAttribute('scope')).toBe('col')
  expect(name.hasAttribute('aria-sort')).toBe(false)
  expect(name.hasAttribute('data-sortable')).toBe(true)
  expect(actions.hasAttribute('data-sortable')).toBe(false)
  expect((screen.getByRole('button', { name: 'Actions' }) as HTMLButtonElement).disabled).toBe(true)

  await userEvent.click(screen.getByRole('button', { name: 'Name' }))
  expect(name.getAttribute('aria-sort')).toBe('ascending')
  expect(name.getAttribute('data-sort')).toBe('asc')

  await userEvent.keyboard('{Enter}')
  expect(name.getAttribute('aria-sort')).toBe('descending')
  expect(screen.getByRole('button', { name: 'Name' }).getAttribute('data-sort')).toBe('desc')

  await userEvent.click(screen.getByRole('button', { name: 'Age' }))
  expect(name.hasAttribute('aria-sort')).toBe(false)
  expect(age.getAttribute('aria-sort')).toBe('ascending')
})

test('controlled sort only changes through onSortChange', async () => {
  const onSortChange = vi.fn()
  function Controlled() {
    const [sort, setSort] = useState<TableSort | null>({ key: 'name', direction: 'asc' })
    return (
      <Table.Root sort={sort} onSortChange={onSortChange}>
        <Table.Head>
          <Table.Row>
            <Table.HeaderCell sortKey="name">
              <Table.SortTrigger>Name</Table.SortTrigger>
            </Table.HeaderCell>
          </Table.Row>
        </Table.Head>
        <Table.Footer>
          <Table.Row>
            <Table.Cell>
              <button onClick={() => setSort(null)}>reset</button>
            </Table.Cell>
          </Table.Row>
        </Table.Footer>
      </Table.Root>
    )
  }
  render(<Controlled />)
  const name = screen.getByRole('columnheader')

  await userEvent.click(screen.getByRole('button', { name: 'Name' }))
  expect(onSortChange).toHaveBeenCalledWith({ key: 'name', direction: 'desc' })
  expect(name.getAttribute('aria-sort')).toBe('ascending')

  await userEvent.click(screen.getByRole('button', { name: 'reset' }))
  expect(name.hasAttribute('aria-sort')).toBe(false)
})

test('row selection and select-all over mounted, enabled rows', async () => {
  const onSelectedChange = vi.fn()
  render(
    <Table.Root defaultSelected={[99]} onSelectedChange={onSelectedChange}>
      <Table.Head>
        <Table.Row>
          <Table.HeaderCell>
            <SelectAll />
          </Table.HeaderCell>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        {[1, 2].map((id) => (
          <Table.Row key={id} value={id}>
            <Table.Cell>
              <SelectRow value={id} />
            </Table.Cell>
          </Table.Row>
        ))}
        <Table.Row value={3} disabled>
          <Table.Cell>locked</Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table.Root>,
  )
  const all = screen.getByRole('checkbox', { name: 'all' }) as HTMLInputElement
  const [head, first, second, locked] = screen.getAllByRole('row')

  expect(head.hasAttribute('aria-selected')).toBe(false)
  expect(first.getAttribute('aria-selected')).toBe('false')
  expect(locked.hasAttribute('data-disabled')).toBe(true)

  await userEvent.click(screen.getByRole('checkbox', { name: 'row 1' }))
  expect(first.getAttribute('aria-selected')).toBe('true')
  expect(first.hasAttribute('data-selected')).toBe(true)
  expect(all.checked).toBe(false)
  expect(all.getAttribute('data-some')).toBe('true')

  await userEvent.click(all)
  expect(onSelectedChange).toHaveBeenLastCalledWith([99, 1, 2])
  expect(second.hasAttribute('data-selected')).toBe(true)
  expect(locked.hasAttribute('data-selected')).toBe(false)
  expect(all.checked).toBe(true)
  expect(all.getAttribute('data-some')).toBe('false')

  await userEvent.click(all)
  expect(onSelectedChange).toHaveBeenLastCalledWith([99])
  expect(first.getAttribute('aria-selected')).toBe('false')
})

test('semantic parts render native elements, Empty and Loading span the table', () => {
  render(
    <Table.Root>
      <Table.Caption>Users</Table.Caption>
      <Table.Body>
        <Table.Empty>No results</Table.Empty>
        <Table.Loading colSpan={3}>Loading</Table.Loading>
      </Table.Body>
      <Table.Footer>
        <Table.Row>{(props) => <tr {...props} data-custom="" />}</Table.Row>
      </Table.Footer>
    </Table.Root>,
  )
  const empty = screen.getByText('No results') as HTMLTableCellElement

  expect(screen.getByRole('table', { name: 'Users' }).tagName).toBe('TABLE')
  expect(screen.getByText('Users').tagName).toBe('CAPTION')
  expect(empty.tagName).toBe('TD')
  expect(empty.parentElement?.tagName).toBe('TR')
  expect(empty.parentElement?.parentElement?.tagName).toBe('TBODY')
  expect(empty.colSpan).toBe(1000)
  expect((screen.getByText('Loading') as HTMLTableCellElement).colSpan).toBe(3)
  expect(document.querySelector('tfoot > tr[data-custom]')).not.toBeNull()
})

test('parts throw outside Root', () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  expect(() => render(<Table.Row />)).toThrow('Table parts must be rendered inside <Table.Root>')
  error.mockRestore()
})
