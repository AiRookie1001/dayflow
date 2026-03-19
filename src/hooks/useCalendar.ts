/* ============================================================
   DayFlow — useCalendar Hook
   CAL owns this. Manages:
     - selectedDate  (synced with store)
     - weekOffset    (which week the strip shows)
     - pickerOpen    (inline date picker toggle)
     - pickerMonth   (month shown in the picker grid)
   All heavy date math delegated to dateUtils.ts
   ============================================================ */
import { useState, useCallback, useMemo } from 'react'
import { useDayStore } from '@store/useDayStore'
import {
  toDateKey,
  fromDateKey,
  todayKey,
  isSameDay,
  isToday,
  isFuture,
  getWeekDays,
  getOffsetWeekMonday,
  getWeekOffset,
  weekdayIndex,
  buildMonthGrid,
  formatDayLabel,
  getDayGreeting,
  type MonthGridDay,
} from '@utils/dateUtils'

// ─────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────

export interface WeekDay {
  date:       Date
  dateKey:    string
  dayNum:     number
  /** Mon=0 … Sun=6 label index */
  stripIndex: number
  label:      string    // "Mon", "Tue" …
  isToday:    boolean
  isSelected: boolean
  isWeekend:  boolean
  hasBlocks:  boolean
}

export interface CalendarState {
  // ── Selected day ──
  selectedDateKey:  string
  selectedDate:     Date
  dayLabel:         string     // "Monday, Mar 16"
  monthYearLabel:   string     // "March 2026" — shown in header
  greeting:         string     // "Morning, Alex."

  // ── Week strip ──
  weekDays:         WeekDay[]
  weekOffset:       number

  // ── Picker ──
  pickerOpen:       boolean
  pickerMonthGrid:  MonthGridDay[]
  pickerMonthLabel: string     // "March 2026"

  // ── Progress context ──
  isSelectedToday:  boolean
  isSelectedFuture: boolean
  isSelectedPast:   boolean

  // ── Actions ──
  selectDate:       (dateKey: string) => void
  shiftWeek:        (dir: 1 | -1) => void
  togglePicker:     () => void
  closePicker:      () => void
  pickerShiftMonth: (dir: 1 | -1) => void
  jumpToToday:      () => void
}

// ─────────────────────────────────────────
// HOOK
// ─────────────────────────────────────────

export function useCalendar(
  /** Set of dateKeys that have blocks — used to render dots */
  datesWithBlocks: Set<string> = new Set(),
): CalendarState {
  const { selectedDate: selectedDateKey, setSelectedDate, blocks } = useDayStore()

  // Derive datesWithBlocks from store if not passed in
  const blockedDates = useMemo(() => {
    if (datesWithBlocks.size > 0) return datesWithBlocks
    const s = new Set<string>()
    blocks.forEach((b) => s.add(b.date))
    return s
  }, [blocks, datesWithBlocks])

  // Base = real today (never changes)
  const today = useMemo(() => new Date(), [])

  // Week strip offset from today's week
  const [weekOffset, setWeekOffset] = useState<number>(() =>
    getWeekOffset(today, fromDateKey(selectedDateKey)),
  )

  // Picker open/closed
  const [pickerOpen, setPickerOpen] = useState(false)

  // Month shown inside the picker (year + month index)
  const [pickerYear,  setPickerYear]  = useState(() => fromDateKey(selectedDateKey).getFullYear())
  const [pickerMonth, setPickerMonth] = useState(() => fromDateKey(selectedDateKey).getMonth())

  // ── Derived values ────────────────────────────────────────

  const selectedDate = useMemo(() => fromDateKey(selectedDateKey), [selectedDateKey])

  const weekMonday = useMemo(
    () => getOffsetWeekMonday(today, weekOffset),
    [today, weekOffset],
  )

  const weekDays = useMemo<WeekDay[]>(() => {
    return getWeekDays(weekMonday).map((d) => ({
      date:       d,
      dateKey:    toDateKey(d),
      dayNum:     d.getDate(),
      stripIndex: weekdayIndex(d),
      label:      ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][weekdayIndex(d)],
      isToday:    isToday(d),
      isSelected: isSameDay(d, selectedDate),
      isWeekend:  d.getDay() === 0 || d.getDay() === 6,
      hasBlocks:  blockedDates.has(toDateKey(d)),
    }))
  }, [weekMonday, selectedDate, blockedDates])

  // Month/year shown in the cal-header (derived from midpoint of week = Thursday)
  const midWeekDate = useMemo(() => {
    const thu = new Date(weekMonday)
    thu.setDate(thu.getDate() + 3)
    return thu
  }, [weekMonday])

  const monthYearLabel = useMemo(
    () => `${['January','February','March','April','May','June','July','August','September','October','November','December'][midWeekDate.getMonth()]} ${midWeekDate.getFullYear()}`,
    [midWeekDate],
  )

  const pickerMonthGrid = useMemo(
    () => buildMonthGrid(pickerYear, pickerMonth),
    [pickerYear, pickerMonth],
  )

  const pickerMonthLabel = useMemo(
    () => `${['January','February','March','April','May','June','July','August','September','October','November','December'][pickerMonth]} ${pickerYear}`,
    [pickerMonth, pickerYear],
  )

  const isSelectedToday  = useMemo(() => isSameDay(selectedDate, today), [selectedDate, today])
  const isSelectedFuture = useMemo(() => isFuture(selectedDate), [selectedDate])
  const isSelectedPast   = useMemo(() => !isSelectedToday && !isSelectedFuture, [isSelectedToday, isSelectedFuture])

  // ── Actions ───────────────────────────────────────────────

  const selectDate = useCallback((dateKey: string) => {
    setSelectedDate(dateKey)
    // Sync week strip to show the week of the selected date
    const newOffset = getWeekOffset(today, fromDateKey(dateKey))
    setWeekOffset(newOffset)
    // Sync picker month
    const d = fromDateKey(dateKey)
    setPickerYear(d.getFullYear())
    setPickerMonth(d.getMonth())
  }, [setSelectedDate, today])

  const shiftWeek = useCallback((dir: 1 | -1) => {
    const newOffset = weekOffset + dir
    setWeekOffset(newOffset)

    // Move selectedDate to same weekday in new week
    const newMonday  = getOffsetWeekMonday(today, newOffset)
    const currentDow = weekdayIndex(selectedDate)
    const newDate    = new Date(newMonday)
    newDate.setDate(newDate.getDate() + currentDow)
    const newKey = toDateKey(newDate)
    setSelectedDate(newKey)

    // Sync picker month to new midweek
    const thu = new Date(newMonday)
    thu.setDate(thu.getDate() + 3)
    setPickerYear(thu.getFullYear())
    setPickerMonth(thu.getMonth())
  }, [weekOffset, today, selectedDate, setSelectedDate])

  const togglePicker = useCallback(() => {
    if (!pickerOpen) {
      // Open picker on the month of selected date
      const d = fromDateKey(selectedDateKey)
      setPickerYear(d.getFullYear())
      setPickerMonth(d.getMonth())
    }
    setPickerOpen((o) => !o)
  }, [pickerOpen, selectedDateKey])

  const closePicker = useCallback(() => setPickerOpen(false), [])

  const pickerShiftMonth = useCallback((dir: 1 | -1) => {
    setPickerMonth((m) => {
      const newMonth = m + dir
      if (newMonth < 0) {
        setPickerYear((y) => y - 1)
        return 11
      }
      if (newMonth > 11) {
        setPickerYear((y) => y + 1)
        return 0
      }
      return newMonth
    })
  }, [])

  const jumpToToday = useCallback(() => {
    const key = todayKey()
    selectDate(key)
    closePicker()
  }, [selectDate, closePicker])

  // ── Return ────────────────────────────────────────────────

  return {
    selectedDateKey,
    selectedDate,
    dayLabel:         formatDayLabel(selectedDateKey),
    monthYearLabel,
    greeting:         getDayGreeting(selectedDateKey),
    weekDays,
    weekOffset,
    pickerOpen,
    pickerMonthGrid,
    pickerMonthLabel,
    isSelectedToday,
    isSelectedFuture,
    isSelectedPast,
    selectDate,
    shiftWeek,
    togglePicker,
    closePicker,
    pickerShiftMonth,
    jumpToToday,
  }
}
