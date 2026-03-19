import type { WeekDay } from '@hooks/useCalendar'
import s from './WeekStrip.module.css'

interface WeekStripProps {
  days:        WeekDay[]
  dayLabel:    string
  onSelect:    (dateKey: string) => void
  onShift:     (dir: 1 | -1) => void
  onLabelClick: () => void
  pickerOpen:  boolean
}

export function WeekStrip({
  days, dayLabel, onSelect, onShift, onLabelClick, pickerOpen,
}: WeekStripProps) {
  return (
    <div className={s.root}>
      {/* Day label + picker toggle */}
      <div className={s.header}>
        <button className={s.dayLabelBtn} onClick={onLabelClick}>
          <span className={s.dayLabel}>{dayLabel}</span>
          <span className={`${s.caret} ${pickerOpen ? s.caretOpen : ''}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </span>
        </button>
        <div className={s.arrows}>
          <button className={s.arrow} onClick={() => onShift(-1)} aria-label="Previous week">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <button className={s.arrow} onClick={() => onShift(1)} aria-label="Next week">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </div>

      {/* 7-day pills */}
      <div className={s.strip}>
        {days.map((d) => (
          <button
            key={d.dateKey}
            className={`${s.pill}
              ${d.isSelected ? s.selected : ''}
              ${d.isToday && !d.isSelected ? s.today : ''}
            `}
            onClick={() => onSelect(d.dateKey)}
          >
            <span className={s.dow}>{d.label}</span>
            <span className={s.num}>{d.dayNum}</span>
            <span className={`${s.dot} ${d.hasBlocks ? s.dotVisible : ''}`} />
          </button>
        ))}
      </div>
    </div>
  )
}
