/* ============================================================
   DayFlow — useAutoScroll
   On Today screen mount, scrolls the timeline so the "now"
   indicator is visible near the top third of the viewport.
   ============================================================ */
import { useEffect, useRef } from 'react'
import { todayKey } from '@utils/dateUtils'
import { useDayStore } from '@store/useDayStore'

export function useAutoScroll(enabled = true) {
  const scrollRef  = useRef<HTMLDivElement>(null)
  const didScroll  = useRef(false)
  const { selectedDate } = useDayStore()

  useEffect(() => {
    if (!enabled)              return
    if (didScroll.current)     return
    if (selectedDate !== todayKey()) return

    const el = scrollRef.current
    if (!el) return

    // Small delay to let DOM paint first
    const t = setTimeout(() => {
      const nowEl = el.querySelector('[data-now-indicator]') as HTMLElement | null
      if (nowEl) {
        const elTop    = nowEl.offsetTop
        const viewH    = el.clientHeight
        // Scroll so the now-line sits at 30% from top
        el.scrollTo({ top: Math.max(0, elTop - viewH * 0.3), behavior: 'smooth' })
        didScroll.current = true
      }
    }, 150)

    return () => clearTimeout(t)
  }, [enabled, selectedDate])

  // Reset when date changes so it re-scrolls on return to today
  useEffect(() => {
    didScroll.current = false
  }, [selectedDate])

  return scrollRef
}
