import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Slider } from '.'

// jsdom has no layout and no pointer capture
function mockTrack(track: HTMLElement) {
  track.getBoundingClientRect = () => ({ left: 0, top: 0, right: 200, bottom: 200, width: 200, height: 200 }) as DOMRect
  track.setPointerCapture = vi.fn()
}

test('keyboard moves the thumb and commits', async () => {
  const onValueChange = vi.fn()
  const onValueCommit = vi.fn()
  render(
    <Slider.Root defaultValue={50} step={5} onValueChange={onValueChange} onValueCommit={onValueCommit}>
      <Slider.Track>
        <Slider.Indicator data-testid="indicator" />
        <Slider.Thumb aria-label="Volume" />
      </Slider.Track>
    </Slider.Root>,
  )
  const thumb = screen.getByRole('slider', { name: 'Volume' })
  const now = () => thumb.getAttribute('aria-valuenow')

  await userEvent.tab()
  expect(document.activeElement).toBe(thumb)

  await userEvent.keyboard('{ArrowRight}')
  expect(now()).toBe('55')
  expect(onValueChange).toHaveBeenLastCalledWith(55, 0)
  expect(onValueCommit).toHaveBeenLastCalledWith(55)
  expect(thumb.style.left).toBe('55%')
  expect(screen.getByTestId('indicator').style.width).toBe('55%')

  await userEvent.keyboard('{ArrowDown}{ArrowLeft}')
  expect(now()).toBe('45')
  await userEvent.keyboard('{PageUp}')
  expect(now()).toBe('95')
  await userEvent.keyboard('{PageDown}')
  expect(now()).toBe('45')
  await userEvent.keyboard('{Shift>}{ArrowUp}{/Shift}')
  expect(now()).toBe('95')
  await userEvent.keyboard('{Home}')
  expect(now()).toBe('0')
  await userEvent.keyboard('{End}')
  expect(now()).toBe('100')

  onValueCommit.mockClear()
  await userEvent.keyboard('{End}')
  expect(onValueCommit).not.toHaveBeenCalled()
})

test('pointer drag sets the value, snaps to step and commits on release', () => {
  const onValueCommit = vi.fn()
  render(
    <Slider.Root defaultValue={0} step={10} onValueCommit={onValueCommit}>
      <Slider.Track data-testid="track">
        <Slider.Thumb />
      </Slider.Track>
    </Slider.Root>,
  )
  const track = screen.getByTestId('track')
  const thumb = screen.getByRole('slider')
  mockTrack(track)

  fireEvent.pointerDown(track, { button: 0, pointerId: 1, clientX: 61 })
  expect(track.setPointerCapture).toHaveBeenCalledWith(1)
  expect(thumb.getAttribute('aria-valuenow')).toBe('30')
  expect(document.activeElement).toBe(thumb)
  expect(track.hasAttribute('data-dragging')).toBe(true)

  fireEvent.pointerMove(track, { pointerId: 1, clientX: 500 })
  expect(thumb.getAttribute('aria-valuenow')).toBe('100')
  expect(onValueCommit).not.toHaveBeenCalled()

  fireEvent.pointerUp(track, { pointerId: 1 })
  expect(onValueCommit).toHaveBeenCalledExactlyOnceWith(100)
  expect(track.hasAttribute('data-dragging')).toBe(false)

  fireEvent.pointerMove(track, { pointerId: 1, clientX: 0 })
  expect(thumb.getAttribute('aria-valuenow')).toBe('100')
})

test('range: closest thumb moves and thumbs do not cross', async () => {
  const onValueChange = vi.fn()
  render(
    <form data-testid="form">
      <Slider.Root defaultValue={[20, 80]} name="price" onValueChange={onValueChange}>
        <Slider.Value data-testid="value" />
        <Slider.Track data-testid="track">
          <Slider.Indicator data-testid="indicator" />
          <Slider.Thumb index={0} aria-label="Min" />
          <Slider.Thumb index={1} aria-label="Max" />
        </Slider.Track>
      </Slider.Root>
    </form>,
  )
  const track = screen.getByTestId('track')
  const indicator = screen.getByTestId('indicator')
  mockTrack(track)

  expect(indicator.style.left).toBe('20%')
  expect(indicator.style.width).toBe('60%')

  fireEvent.pointerDown(track, { button: 0, pointerId: 1, clientX: 140 })
  expect(onValueChange).toHaveBeenLastCalledWith([20, 70], 1)

  fireEvent.pointerMove(track, { pointerId: 1, clientX: 0 })
  expect(onValueChange).toHaveBeenLastCalledWith([20, 20], 1)
  fireEvent.pointerUp(track, { pointerId: 1 })

  screen.getByRole('slider', { name: 'Min' }).focus()
  await userEvent.keyboard('{End}')
  expect(screen.getByRole('slider', { name: 'Min' }).getAttribute('aria-valuenow')).toBe('20')

  await userEvent.keyboard('{Home}')
  expect(screen.getByTestId('value').textContent).toBe('0 – 20')
  expect(new FormData(screen.getByTestId<HTMLFormElement>('form')).getAll('price')).toEqual(['0', '20'])
})

test('controlled value only follows the prop', async () => {
  const onValueChange = vi.fn()
  render(
    <Slider.Root value={0.2} min={0} max={1} step={0.1} onValueChange={onValueChange}>
      <Slider.Track>
        <Slider.Thumb />
      </Slider.Track>
    </Slider.Root>,
  )
  const thumb = screen.getByRole('slider')

  thumb.focus()
  await userEvent.keyboard('{ArrowRight}')
  expect(onValueChange).toHaveBeenLastCalledWith(0.3, 0)
  expect(thumb.getAttribute('aria-valuenow')).toBe('0.2')
})

test('vertical orientation maps the pointer from the bottom', () => {
  render(
    <Slider.Root defaultValue={0} orientation="vertical">
      <Slider.Track data-testid="track">
        <Slider.Thumb />
      </Slider.Track>
    </Slider.Root>,
  )
  const track = screen.getByTestId('track')
  const thumb = screen.getByRole('slider')
  mockTrack(track)

  fireEvent.pointerDown(track, { button: 0, pointerId: 1, clientY: 50 })
  expect(thumb.getAttribute('aria-valuenow')).toBe('75')
  expect(thumb.getAttribute('aria-orientation')).toBe('vertical')
  expect(thumb.getAttribute('data-orientation')).toBe('vertical')
  expect(thumb.style.bottom).toBe('75%')
})

test('disabled ignores keyboard and pointer', async () => {
  const onValueChange = vi.fn()
  render(
    <Slider.Root defaultValue={50} disabled onValueChange={onValueChange}>
      <Slider.Track data-testid="track">
        <Slider.Thumb />
      </Slider.Track>
    </Slider.Root>,
  )
  const track = screen.getByTestId('track')
  const thumb = screen.getByRole('slider')
  mockTrack(track)

  expect(thumb.getAttribute('aria-disabled')).toBe('true')
  expect(thumb.hasAttribute('tabindex')).toBe(false)

  fireEvent.pointerDown(track, { button: 0, pointerId: 1, clientX: 10 })
  fireEvent.keyDown(thumb, { key: 'ArrowRight' })
  expect(onValueChange).not.toHaveBeenCalled()
})
