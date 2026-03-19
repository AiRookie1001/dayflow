/* ============================================================
   DayFlow — useFocusData
   Derives everything the Focus screen needs from the store.
   No raw store access in the screen component itself.
   ============================================================ */
import { useMemo } from 'react'
import { useDayStore } from '@store/useDayStore'
import { useClock } from '@hooks/useClock'
import {
  blockCompletionFraction,
  isBlockComplete,
  timeToMinutes,
  getDuration,
  formatTime,
} from '@utils/blockUtils'
import { todayKey } from '@utils/dateUtils'
import type { TimeBlock, CategoryMeta } from '@/types'

// ── Types ─────────────────────────────────────────────────

export interface FocusBlock {
  block:       TimeBlock
  category:    CategoryMeta
  progressPct: number
  isComplete:  boolean
  /** active subtask — the first uncompleted one */
  activeSubtask: { name: string; startTime: string | null } | null
}

export interface CategorySlice {
  categoryId:  string
  name:        string
  color:       string
  bgColor:     string
  minutes:     number
  pct:         number   // 0–100 width %
}

export type FocusState =
  | { kind: 'no-blocks' }
  | { kind: 'active';   current: FocusBlock; upcoming: FocusBlock[]; missed: FocusBlock[]; done: FocusBlock[]; catSlices: CategorySlice[]; progressPct: number; blocksTotal: number; blocksDone: number; plannedMin: number; remainingMin: number; nowTag: string }
  | { kind: 'between';  nextUp: FocusBlock;  upcoming: FocusBlock[]; missed: FocusBlock[]; done: FocusBlock[]; catSlices: CategorySlice[]; progressPct: number; blocksTotal: number; blocksDone: number; plannedMin: number; remainingMin: number; minsUntilNext: number; nowTag: string }
  | { kind: 'complete'; done: FocusBlock[];  catSlices: CategorySlice[]; progressPct: number; blocksTotal: number }

// ── Hook ──────────────────────────────────────────────────

export function useFocusData(): FocusState {
  const { selectedDate, getBlocksForDate, getCategory } = useDayStore()
  const { nowMin, nowTag } = useClock()

  const blocks = getBlocksForDate(selectedDate)

  return useMemo(() => {
    if (blocks.length === 0) return { kind: 'no-blocks' }

    const isSelectedToday = selectedDate === todayKey()

    // ── Wrap blocks with derived data ──
    const wrapped: FocusBlock[] = blocks.map((b) => ({
      block:       b,
      category:    getCategory(b.categoryId),
      progressPct: Math.round(blockCompletionFraction(b) * 100),
      isComplete:  isBlockComplete(b),
      activeSubtask: b.subtasks.find((s) => !s.done)
        ? { name: b.subtasks.find((s) => !s.done)!.name, startTime: b.subtasks.find((s) => !s.done)!.startTime }
        : null,
    }))

    // ── Category slices ──
    const totalMin = blocks.reduce(
      (acc, b) => acc + timeToMinutes(b.endTime) - timeToMinutes(b.startTime), 0,
    )
    const catMap = new Map<string, { meta: CategoryMeta; minutes: number }>()
    blocks.forEach((b) => {
      const mins = timeToMinutes(b.endTime) - timeToMinutes(b.startTime)
      const cat  = getCategory(b.categoryId)
      const prev = catMap.get(b.categoryId)
      catMap.set(b.categoryId, { meta: cat, minutes: (prev?.minutes ?? 0) + mins })
    })
    const catSlices: CategorySlice[] = Array.from(catMap.values()).map(({ meta, minutes }) => ({
      categoryId: meta.id,
      name:       meta.name,
      color:      meta.color,
      bgColor:    meta.bgColor,
      minutes,
      pct: totalMin > 0 ? Math.round((minutes / totalMin) * 100) : 0,
    }))

    // ── Summary stats ──
    const progressPct   = Math.round(wrapped.reduce((acc, w) => acc + blockCompletionFraction(w.block), 0) / wrapped.length * 100)
    const blocksTotal   = wrapped.length
    const blocksDone    = wrapped.filter((w) => w.isComplete).length
    const plannedMin    = totalMin
    const doneMin       = blocks.reduce((acc, b) => {
      const frac = blockCompletionFraction(b)
      return acc + frac * (timeToMinutes(b.endTime) - timeToMinutes(b.startTime))
    }, 0)
    const remainingMin = Math.max(0, plannedMin - Math.round(doneMin))

    const shared = { catSlices, progressPct, blocksTotal, blocksDone, plannedMin, remainingMin, nowTag }

    // ── All complete ──
    if (wrapped.every((w) => w.isComplete)) {
      return { kind: 'complete', done: wrapped, catSlices, progressPct: 100, blocksTotal }
    }

    if (!isSelectedToday) {
      const isPastDay  = selectedDate < todayKey()
      const done       = wrapped.filter((w) => w.isComplete)
      const incomplete = wrapped.filter((w) => !w.isComplete)
      if (incomplete.length === 0) {
        return { kind: 'complete', done: wrapped, catSlices, progressPct: 100, blocksTotal }
      }
      const nextUp  = incomplete[0]
      // Past days: incomplete = missed. Future days: incomplete = upcoming
      const missed   = isPastDay ? incomplete.slice(1) : []
      const upcoming = isPastDay ? [] : incomplete.slice(1)
      return { kind: 'between', nextUp, upcoming, missed, done, minsUntilNext: isPastDay ? -1 : 0, ...shared }
    }

    // ── Find current / next for today ──
    const current = wrapped.find((w) => {
      const start = timeToMinutes(w.block.startTime)
      const end   = timeToMinutes(w.block.endTime)
      return nowMin >= start && nowMin < end
    })

    if (current) {
      const others   = wrapped.filter((w) => w !== current)
      const done     = others.filter((w) => w.isComplete)
      const missed   = others.filter((w) => !w.isComplete && timeToMinutes(w.block.endTime) <= nowMin)
      const upcoming = others.filter((w) => !w.isComplete && timeToMinutes(w.block.startTime) > nowMin)
      return { kind: 'active', current, upcoming, missed, done, ...shared } as FocusState
    }

    // Between blocks or before day starts
    const nextUp = wrapped.find((w) => !w.isComplete && timeToMinutes(w.block.startTime) > nowMin)
    if (nextUp) {
      const minsUntilNext = timeToMinutes(nextUp.block.startTime) - nowMin
      const done     = wrapped.filter((w) => w.isComplete)
      const missed   = wrapped.filter((w) => w !== nextUp && !w.isComplete && timeToMinutes(w.block.endTime) <= nowMin)
      const upcoming = wrapped.filter((w) => w !== nextUp && !w.isComplete && timeToMinutes(w.block.startTime) > nowMin)
      return { kind: 'between', nextUp, upcoming, missed, done, minsUntilNext, ...shared }
    }

    // Past all blocks on today — show missed (incomplete) and done separately
    const allMissed  = wrapped.filter((w) => !w.isComplete)
    const allDone    = wrapped.filter((w) =>  w.isComplete)
    if (allMissed.length > 0) {
      // There are incomplete blocks and we're past all of them — show as "between" with no nextUp
      // Use the last block as a fake nextUp placeholder for the UI, but mark minsUntilNext as -1
      return {
        kind: 'between',
        nextUp:        allMissed[0],   // show first missed as "review"
        upcoming:      [],
        missed:        allMissed.slice(1),
        done:          allDone,
        minsUntilNext: -1,             // -1 = already passed, UI handles this
        ...shared,
      }
    }
    return { kind: 'complete', done: wrapped, catSlices, progressPct: 100, blocksTotal }
  }, [blocks, nowMin, selectedDate, getCategory, nowTag])
}

// ── Helpers ───────────────────────────────────────────────

export function formatMinsLeft(mins: number): string {
  if (mins <= 0)  return 'ending'
  if (mins < 60)  return `${mins}m left`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m === 0 ? `${h}h left` : `${h}h ${m}m left`
}

export function formatMinsUntil(mins: number): string {
  if (mins <= 0)   return 'now'
  if (mins < 60)   return `in ${mins}m`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m === 0 ? `in ${h}h` : `in ${h}h ${m}m`
}

export { getDuration, formatTime }
