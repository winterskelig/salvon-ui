import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { useRovingFocus } from './use-roving-focus'

function LateGroup() {
  const [open, setOpen] = useState(false)
  const roving = useRovingFocus({ orientation: 'vertical' })
  return (
    <>
      <button onClick={() => setOpen(true)}>open</button>
      {open && (
        <div ref={roving.ref as React.RefObject<HTMLDivElement>} onKeyDown={roving.onKeyDown}>
          <button data-roving-item="">one</button>
          <button data-roving-item="">two</button>
        </div>
      )}
    </>
  )
}

test('manages a group that mounts after the hook', async () => {
  render(<LateGroup />)
  await userEvent.click(screen.getByText('open'))

  const one = screen.getByText('one')
  const two = screen.getByText('two')
  expect(one.tabIndex).toBe(0)
  expect(two.tabIndex).toBe(-1)

  one.focus()
  await userEvent.keyboard('{ArrowDown}')
  expect(document.activeElement).toBe(two)
  expect(two.tabIndex).toBe(0)
})
