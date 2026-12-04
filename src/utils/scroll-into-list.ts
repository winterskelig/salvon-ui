// unlike scrollIntoView this never scrolls the page: a popup that floating-ui has not positioned yet sits at 0,0
export function scrollIntoList(node: HTMLElement) {
  let list = node.parentElement
  while (list && list !== document.body && !/auto|scroll/.test(getComputedStyle(list).overflowY)) {
    list = list.parentElement
  }
  if (!list || list === document.body) return

  const item = node.getBoundingClientRect()
  const box = list.getBoundingClientRect()
  if (item.top < box.top) list.scrollTop -= box.top - item.top
  else if (item.bottom > box.bottom) list.scrollTop += item.bottom - box.bottom
}
