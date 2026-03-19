/* ============================================================
   DayFlow — Block Utility Functions
   DANA owns this. Pure functions — no React, no store imports.
   ============================================================ */
import type { TimeBlock, Subtask, DaySummary } from '@/types'

// ── Block completion ──────────────────────────────────────

/**
 * Returns 0.0–1.0 completion fraction for a single block.
 *
 * Rules (each block = 1 unit of the day):
 *   - No subtasks → block.done ? 1.0 : 0.0
 *   - Has subtasks → doneSubtasks / totalSubtasks
 *
 * Example with 2 blocks (Breakfast=no subtask, Work=2 subtasks):
 *   Breakfast ticked → 1.0
 *   Work subtask 1 ticked → 0.5
 *   Total: (1.0 + 0.5) / 2 = 75%
 */
export function blockCompletionFraction(block: TimeBlock): number {
  if (block.subtasks.length === 0) {
    return block.done ? 1.0 : 0.0
  }
  const done = block.subtasks.filter((s) => s.done).length
  return done / block.subtasks.length
}

/** Returns 0–100 progress percentage for a single block (for the detail view bar) */
export function getBlockProgress(block: TimeBlock): number {
  return Math.round(blockCompletionFraction(block) * 100)
}

/** Returns true if a block is fully complete */
export function isBlockComplete(block: TimeBlock): boolean {
  if (block.subtasks.length === 0) return block.done
  return block.subtasks.every((s) => s.done)
}

// ── Day summary ───────────────────────────────────────────

export function computeDaySummary(blocks: TimeBlock[], date: string): DaySummary {
  const dayBlocks = blocks.filter((b) => b.date === date)
  const total     = dayBlocks.length

  if (total === 0) {
    return { date, totalBlocks: 0, doneBlocks: 0, progressPct: 0, hasBlocks: false }
  }

  // Each block contributes equally to the day (1/total each)
  const sumFractions = dayBlocks.reduce(
    (acc, b) => acc + blockCompletionFraction(b),
    0,
  )

  return {
    date,
    totalBlocks: total,
    doneBlocks:  dayBlocks.filter(isBlockComplete).length,
    progressPct: Math.round((sumFractions / total) * 100),
    hasBlocks:   true,
  }
}

// ── Sorting ───────────────────────────────────────────────

/** Sort blocks chronologically by startTime "HH:mm" */
export function sortBlocksByTime(blocks: TimeBlock[]): TimeBlock[] {
  return [...blocks].sort((a, b) => {
    const [ah, am] = a.startTime.split(':').map(Number)
    const [bh, bm] = b.startTime.split(':').map(Number)
    return ah * 60 + am - (bh * 60 + bm)
  })
}

// ── Time helpers ──────────────────────────────────────────

/** Convert "HH:mm" to total minutes since midnight */
export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

/** Convert minutes since midnight to "HH:mm" */
export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60).toString().padStart(2, '0')
  const m = (minutes % 60).toString().padStart(2, '0')
  return `${h}:${m}`
}

/** Returns human-readable duration e.g. "1 hr 30 min" */
export function getDuration(startTime: string, endTime: string): string {
  const diff = timeToMinutes(endTime) - timeToMinutes(startTime)
  if (diff <= 0) return '—'
  const h = Math.floor(diff / 60)
  const m = diff % 60
  if (h === 0) return `${m} min`
  if (m === 0) return `${h} hr`
  return `${h} hr ${m} min`
}

/** Format "HH:mm" → "7:00 AM" */
export function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour   = h % 12 === 0 ? 12 : h % 12
  return `${hour}:${m.toString().padStart(2, '0')} ${period}`
}

/** Find a subtask by id inside a block */
export function findSubtask(block: TimeBlock, subtaskId: string): Subtask | undefined {
  return block.subtasks.find((s) => s.id === subtaskId)
}
