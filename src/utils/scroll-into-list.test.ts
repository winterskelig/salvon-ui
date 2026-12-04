import { scrollIntoList } from './scroll-into-list'

const rect = (top: number, bottom: number) => () => ({ top, bottom }) as DOMRect

test('scrolls the nearest scrollable ancestor only as far as needed, never the page', () => {
  document.body.innerHTML = '<div id="list" style="overflow-y: auto"><div><div id="item"></div></div></div>'
  const list = document.getElementById('list')!
  const item = document.getElementById('item')!
  list.getBoundingClientRect = rect(100, 200)

  item.getBoundingClientRect = rect(220, 240)
  scrollIntoList(item)
  expect(list.scrollTop).toBe(40)

  item.getBoundingClientRect = rect(70, 90)
  scrollIntoList(item)
  expect(list.scrollTop).toBe(10)

  document.body.innerHTML = '<div id="loose"></div>'
  expect(() => scrollIntoList(document.getElementById('loose')!)).not.toThrow()
})
