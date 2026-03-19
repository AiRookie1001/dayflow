/* ============================================================
   DayFlow — useClock Hook
   CAL owns this. Ticks every minute, exposes formatted time
   and the current "now" position in minutes for the timeline.
   ============================================================ */
import { useState, useEffect } from 'react'
import { formatClockTime, nowMinutes, nowLabel } from '@utils/dateUtils'

export interface ClockState {
  /** Formatted for status bar: "9:41 AM" */
  displayTime: string
  /** Raw minutes since midnight: 0–1439 */
  nowMin: number
  /** "HH:MM" for the now-indicator tag */
  nowTag: string
  /** The Date object at last tick */
  date: Date
}

export function useClock(): ClockState {
  const [tick, setTick] = useState<Date>(new Date())

  useEffect(() => {
    // Align the first tick to the next minute boundary
    const msUntilNextMinute =
      (60 - new Date().getSeconds()) * 1000 - new Date().getMilliseconds()

    const timeout = setTimeout(() => {
      setTick(new Date())

      // Then tick every 60s
      const interval = setInterval(() => setTick(new Date()), 60_000)
      return () => clearInterval(interval)
    }, msUntilNextMinute)

    return () => clearTimeout(timeout)
  }, [])

  return {
    displayTime: formatClockTime(tick),
    nowMin:      nowMinutes(),
    nowTag:      nowLabel(),
    date:        tick,
  }
}
