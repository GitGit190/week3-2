import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { useWindowVirtualizer } from '@tanstack/react-virtual'

export function useVirtualWindowList<ListElement extends HTMLElement, ItemElement extends HTMLElement = ListElement>(
  items: readonly { id: number }[],
  estimate: number,
  layoutRef: RefObject<HTMLElement | null>,
  gap = 0,
) {
  'use no memo'

  const listRef = useRef<ListElement>(null)
  const [scrollMargin, setScrollMargin] = useState(0)

  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return

    const updateScrollMargin = () => setScrollMargin(list.getBoundingClientRect().top + window.scrollY)

    updateScrollMargin()
    window.addEventListener('resize', updateScrollMargin)
    const observer = new ResizeObserver(updateScrollMargin)
    if (layoutRef.current) observer.observe(layoutRef.current)
    if (list.parentElement) observer.observe(list.parentElement)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', updateScrollMargin)
    }
  }, [layoutRef])

  const getItemKey = useCallback((index: number) => items[index].id, [items])
  const virtualizer = useWindowVirtualizer<ItemElement>({
    count: items.length,
    estimateSize: () => estimate,
    gap,
    getItemKey,
    overscan: 5,
    scrollMargin,
  })

  function scrollToStartIfPastList() {
    const layout = layoutRef.current
    if (layout && (listRef.current?.getBoundingClientRect().top ?? 0) < 0) {
      layout.scrollIntoView({ block: 'start' })
    }
  }

  return { listRef, virtualizer, scrollToStartIfPastList }
}
