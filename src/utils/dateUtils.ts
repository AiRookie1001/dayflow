/* ============================================================
   DayFlow — Date Utilities
   CAL owns this file. Pure functions — no React, no side effects.
   All date math isolated here so components stay dumb.
   ============================================================ */

// ─────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────

export const MONTHS_LONG: readonly string[] = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

export const MONTHS_SHORT: readonly string[] = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

export const WEEKDAYS_LONG: readonly string[] = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
]

export const WEEKDAYS_SHORT: readonly string[] = [
  'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat',
]

// Mon-indexed (Mon = 0, Sun = 6) — used for week strip rendering
export const WEEKDAYS_STRIP: readonly string[] = [
  'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun',
]

// Greeting buckets by hour
const HOUR_GREETINGS: readonly string[] = [
  'Night', 'Night', 'Night', 'Night', 'Night', 'Night',         // 00–05
  'Morning', 'Morning', 'Morning', 'Morning', 'Morning', 'Morning', // 06–11
  'Afternoon', 'Afternoon', 'Afternoon', 'Afternoon', 'Afternoon',  // 12–16
  'Evening', 'Evening', 'Evening', 'Evening', 'Evening',            // 17–21
  'Night', 'Night',                                                  // 22–23
]

// ─────────────────────────────────────────
// FORMAT  "YYYY-MM-DD"  ←→  Date
// ─────────────────────────────────────────

/** Date → "YYYY-MM-DD" */
export function toDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** "YYYY-MM-DD" → Date (local midnight, no timezone shift) */
export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Returns today as "YYYY-MM-DD" */
export function todayKey(): string {
  return toDateKey(new Date())
}

// ─────────────────────────────────────────
// COMPARISON
// ─────────────────────────────────────────

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth()    === b.getMonth()    &&
    a.getDate()     === b.getDate()
  )
}

export function isToday(date: Date): boolean {
  return isSameDay(date, new Date())
}

export function isFuture(date: Date): boolean {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d > today
}

export function isPast(date: Date): boolean {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d < today
}

/** Days between two dates (positive = b is after a) */
export function daysBetween(a: Date, b: Date): number {
  const msPerDay = 24 * 60 * 60 * 1000
  const aUTC = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())
  const bUTC = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())
  return Math.round((bUTC - aUTC) / msPerDay)
}

// ─────────────────────────────────────────
// WEEK NAVIGATION
// ─────────────────────────────────────────

/**
 * Returns the Monday of the week containing `date`.
 * Week starts Monday (ISO standard).
 */
export function getMondayOfWeek(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay() // 0 = Sun
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  d.setHours(0, 0, 0, 0)
  return d
}

/** Returns all 7 days (Mon–Sun) for the week containing `monday` */
export function getWeekDays(monday: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(d.getDate() + i)
    return d
  })
}

/**
 * Given a base date and a week offset (0 = current week, +1 = next, etc.)
 * returns the Monday of that week.
 */
export function getOffsetWeekMonday(base: Date, offset: number): Date {
  const monday = getMondayOfWeek(base)
  monday.setDate(monday.getDate() + offset * 7)
  return monday
}

/**
 * Returns the week offset (integer) between the week of `date`
 * and the week of `base`.
 */
export function getWeekOffset(base: Date, date: Date): number {
  const baseMonday = getMondayOfWeek(base)
  const dateMonday = getMondayOfWeek(date)
  return Math.round(daysBetween(baseMonday, dateMonday) / 7)
}

/**
 * Returns the Mon-indexed position of a day (Mon=0 … Sun=6)
 */
export function weekdayIndex(date: Date): number {
  return (date.getDay() + 6) % 7
}

// ─────────────────────────────────────────
// MONTH CALENDAR GRID
// ─────────────────────────────────────────

export interface MonthGridDay {
  date:         Date
  dateKey:      string
  dayNum:       number
  isThisMonth:  boolean
  isToday:      boolean
  isSunday:     boolean
  isSaturday:   boolean
}

/**
 * Builds the full grid (Mon-aligned) for a given year/month.
 * Always returns complete weeks — so length is a multiple of 7.
 */
export function buildMonthGrid(year: number, month: number): MonthGridDay[] {
  const firstDay    = new Date(year, month, 1)
  const startOffset = weekdayIndex(firstDay)          // 0 = Mon
  const startDate   = new Date(year, month, 1 - startOffset)

  const daysInMonth  = new Date(year, month + 1, 0).getDate()
  const totalCells   = Math.ceil((startOffset + daysInMonth) / 7) * 7

  const today = new Date()

  return Array.from({ length: totalCells }, (_, i) => {
    const d = new Date(startDate)
    d.setDate(startDate.getDate() + i)
    return {
      date:        d,
      dateKey:     toDateKey(d),
      dayNum:      d.getDate(),
      isThisMonth: d.getMonth() === month,
      isToday:     isSameDay(d, today),
      isSaturday:  d.getDay() === 6,
      isSunday:    d.getDay() === 0,
    }
  })
}

// ─────────────────────────────────────────
// DISPLAY FORMATTING
// ─────────────────────────────────────────

/** "YYYY-MM-DD" → "Monday, Mar 16" */
export function formatDayLabel(dateKey: string): string {
  const d = fromDateKey(dateKey)
  return `${WEEKDAYS_LONG[d.getDay()]}, ${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`
}

/** "YYYY-MM-DD" → "Mon" */
export function formatDayShort(dateKey: string): string {
  const d = fromDateKey(dateKey)
  return WEEKDAYS_SHORT[d.getDay()]
}

/** "YYYY-MM-DD" → "March 2026" */
export function formatMonthYear(dateKey: string): string {
  const d = fromDateKey(dateKey)
  return `${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`
}

/** Returns "Morning" | "Afternoon" | "Evening" | "Night" based on current hour */
export function getTimeGreeting(): string {
  return HOUR_GREETINGS[new Date().getHours()] ?? 'Morning'
}

/**
 * Context-aware header greeting for the Today screen.
 * - Today  →  "Morning, Alex."
 * - Tomorrow  →  "Tomorrow, Alex."
 * - Future  →  "Wednesday, Mar 18"
 * - Past  →  "Wednesday, Mar 14"
 */
export function getDayGreeting(dateKey: string, name = 'Alex'): string {
  const d      = fromDateKey(dateKey)
  const offset = daysBetween(new Date(), d)

  if (isSameDay(d, new Date())) return `${getTimeGreeting()}, ${name}.`
  if (offset === 1)              return `Tomorrow, ${name}.`
  return formatDayLabel(dateKey)
}

// ─────────────────────────────────────────
// NOW INDICATOR
// ─────────────────────────────────────────

/**
 * Returns the current time as minutes since midnight (0–1439).
 * Used to position the "now" line on the timeline.
 */
export function nowMinutes(): number {
  const now = new Date()
  return now.getHours() * 60 + now.getMinutes()
}

/**
 * Given a day start/end in minutes and a total pixel height,
 * returns the pixel offset for the current time.
 * Returns null if now is outside the displayed range.
 */
export function getNowOffsetPx(
  dayStartMin: number,
  dayEndMin: number,
  totalHeightPx: number,
): number | null {
  const now = nowMinutes()
  if (now < dayStartMin || now > dayEndMin) return null
  const range = dayEndMin - dayStartMin
  return Math.round(((now - dayStartMin) / range) * totalHeightPx)
}

/**
 * Returns "HH:MM" for the current time (for the now-tag label).
 */
export function nowLabel(): string {
  const now = new Date()
  const h   = now.getHours().toString().padStart(2, '0')
  const m   = now.getMinutes().toString().padStart(2, '0')
  return `${h}:${m}`
}

// ─────────────────────────────────────────
// CLOCK / LIVE TIME
// ─────────────────────────────────────────

/** Returns "H:MM AM/PM" formatted current time for status bar */
export function formatClockTime(date: Date = new Date()): string {
  const h      = date.getHours()
  const m      = date.getMinutes().toString().padStart(2, '0')
  const period = h >= 12 ? 'PM' : 'AM'
  const hour   = h % 12 === 0 ? 12 : h % 12
  return `${hour}:${m} ${period}`
}

// ─────────────────────────────────────────
// OFFSET HELPERS  (for add-block default times)
// ─────────────────────────────────────────

/** Returns "YYYY-MM-DD" for today + N days */
export function offsetDay(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return toDateKey(d)
}

/** Rounds current time up to nearest 30-min slot, returns "HH:mm" */
export function nextSlot(): string {
  const now = new Date()
  const totalMin = now.getHours() * 60 + now.getMinutes()
  const rounded  = Math.ceil(totalMin / 30) * 30
  const h = Math.floor(rounded / 60) % 24
  const m = rounded % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}
