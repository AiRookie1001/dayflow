/* ============================================================
   DayFlow — useNowIndicator Hook
   CAL owns this. Tracks current time as a fraction of the
   visible timeline, returning the CSS top% for the now-line.
   Updates every minute via useClock.
   ============================================================ */
import { useMemo } from 'react'
import { useClock } from './useClock'
import { todayKey } from '@utils/dateUtils'
import { useDayStore } from '@store/useDayStore'

interface NowIndicatorState {
  /** 0–100 — percentage from top of timeline to place the now-line */
  topPct: number | null
  /** "HH:MM" label shown beside the dot */
  nowTag: string
  /** Whether the now indicator should show at all (only on today's view) */
  visible: boolean
}

/**
 * @param dayStartMin  Timeline start in minutes e.g. 360 = 6:00 AM
 * @param dayEndMin    Timeline end   in minutes e.g. 1320 = 10:00 PM
 */
export function useNowIndicator(
  dayStartMin = 360,
  dayEndMin   = 1320,
): NowIndicatorState {
  const { nowMin, nowTag } = useClock()
  const selectedDateKey    = useDayStore((s) => s.selectedDate)

  const visible = selectedDateKey === todayKey()

  const topPct = useMemo(() => {
    if (!visible) return null
    if (nowMin < dayStartMin || nowMin > dayEndMin) return null
    const range = dayEndMin - dayStartMin
    return Math.round(((nowMin - dayStartMin) / range) * 100)
  }, [visible, nowMin, dayStartMin, dayEndMin])

  return { topPct, nowTag, visible }
}
