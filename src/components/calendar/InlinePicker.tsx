import type { MonthGridDay } from '@utils/dateUtils'
import s from './InlinePicker.module.css'

interface InlinePickerProps {
  open:         boolean
  monthLabel:   string
  grid:         MonthGridDay[]
  selectedKey:  string
  onSelect:     (dateKey: string) => void
  onShiftMonth: (dir: 1 | -1) => void
  onToday:      () => void
}

const DOW = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

export function InlinePicker({
  open, monthLabel, grid, selectedKey, onSelect, onShiftMonth, onToday,
}: InlinePickerProps) {
  return (
    <div className={`${s.root} ${open ? s.open : ''}`}>
      <div className={s.monthRow}>
        <button className={s.monthArrow} onClick={() => onShiftMonth(-1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6" /></svg>
        </button>
        <span className={s.monthLabel}>{monthLabel}</span>
        <button className={s.monthArrow} onClick={() => onShiftMonth(1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
        </button>
      </div>

      <div className={s.dowRow}>
        {DOW.map((d, i) => <span key={i} className={s.dowCell}>{d}</span>)}
      </div>

      <div className={s.grid}>
        {grid.map((cell) => (
          <button
            key={cell.dateKey}
            className={`${s.cell}
              ${!cell.isThisMonth ? s.otherMonth : ''}
              ${cell.isToday && cell.dateKey !== selectedKey ? s.todayCell : ''}
              ${cell.dateKey === selectedKey ? s.selected : ''}
            `}
            onClick={() => onSelect(cell.dateKey)}
          >
            <span className={s.cellNum}>{cell.dayNum}</span>
          </button>
        ))}
      </div>

      <div className={s.footer}>
        <button className={s.todayChip} onClick={onToday}>Today</button>
        <span className={s.hint}>Tap a day to jump</span>
      </div>
    </div>
  )
}
