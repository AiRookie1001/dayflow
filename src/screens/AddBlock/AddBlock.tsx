import { useState } from 'react'
import { useDayStore } from '@store/useDayStore'
import { Sheet } from '@components/ui/Sheet'
import { nextSlot } from '@utils/dateUtils'
import { timeToMinutes } from '@utils/blockUtils'
import s from './AddBlock.module.css'

const EMOJIS = ['🗣','📚','🎵','💬','✍️','🎯','🧩','🏋️','🧘','🍽','🥑','💻','📋','🎨','🌱','🔬','💡','🤝','🏃','📖']

interface AddBlockProps {
  open:         boolean
  selectedDate: string
  onClose:      () => void
  onSuccess:    (msg: string) => void
}

/** Returns name of overlapping block, or null if clear */
function findOverlap(
  blocks: Array<{ startTime: string; endTime: string; title: string }>,
  start: string,
  end: string,
  excludeId?: string,
): string | null {
  const newStart = timeToMinutes(start)
  const newEnd   = timeToMinutes(end)
  for (const b of blocks) {
    if ((b as { id?: string }).id === excludeId) continue
    const bStart = timeToMinutes(b.startTime)
    const bEnd   = timeToMinutes(b.endTime)
    // Overlap if: newStart < bEnd AND newEnd > bStart
    if (newStart < bEnd && newEnd > bStart) return b.title
  }
  return null
}

export function AddBlock({ open, selectedDate, onClose, onSuccess }: AddBlockProps) {
  const { addBlock, getAllCategories, getBlocksForDate } = useDayStore()
  const categories   = getAllCategories()
  const blocksOnDay  = getBlocksForDate(selectedDate)

  const slot = nextSlot()
  const [h, m] = slot.split(':').map(Number)
  const endSlot = `${String((h + 1) % 24).padStart(2,'0')}:${String(m).padStart(2,'0')}`

  const [title,      setTitle]      = useState('')
  const [icon,       setIcon]       = useState('📋')
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? 'work')
  const [startTime,  setStartTime]  = useState(slot)
  const [endTime,    setEndTime]    = useState(endSlot)
  const [error,      setError]      = useState('')
  const [overlapWarn, setOverlapWarn] = useState('')

  function reset() {
    setTitle(''); setIcon('📋'); setError(''); setOverlapWarn('')
    const s = nextSlot()
    const [h2] = s.split(':').map(Number)
    setStartTime(s)
    setEndTime(`${String((h2+1)%24).padStart(2,'0')}:00`)
  }

  function handleClose() { reset(); onClose() }

  function checkOverlap(start: string, end: string) {
    if (start >= end) { setOverlapWarn(''); return }
    const conflict = findOverlap(blocksOnDay, start, end)
    setOverlapWarn(conflict ? `Overlaps with "${conflict}"` : '')
  }

  function handleStartChange(val: string) {
    setStartTime(val); setError('')
    checkOverlap(val, endTime)
  }

  function handleEndChange(val: string) {
    setEndTime(val); setError('')
    checkOverlap(startTime, val)
  }

  function handleSubmit() {
    if (!title.trim()) { setError('Please enter a block title'); return }
    if (startTime >= endTime) { setError('End time must be after start time'); return }
    const conflict = findOverlap(blocksOnDay, startTime, endTime)
    if (conflict) {
      setError(`Time overlaps with "${conflict}". Please choose a different time.`)
      return
    }
    addBlock({ title: title.trim(), icon, categoryId, date: selectedDate, startTime, endTime, done: false })
    onSuccess(`"${title.trim()}" added ✓`)
    reset()
  }

  return (
    <Sheet open={open} onClose={handleClose} title="New Time Block">
      <div className={s.body}>

        {/* Title */}
        <div className={s.field}>
          <label className={s.label}>Block Title</label>
          <input
            className={s.input}
            type="text"
            placeholder="e.g. Learn French"
            value={title}
            onChange={(e) => { setTitle(e.target.value); setError('') }}
            autoFocus
          />
        </div>

        {/* Category */}
        <div className={s.field}>
          <label className={s.label}>Category</label>
          <div className={s.catRow}>
            {categories.map((cat) => (
              <button
                key={cat.id}
                className={`${s.catChip} ${categoryId === cat.id ? s.catChipActive : ''}`}
                style={categoryId === cat.id ? {
                  background: cat.bgColor,
                  borderColor: cat.color,
                  color: cat.color,
                } : {}}
                onClick={() => setCategoryId(cat.id)}
              >
                {cat.icon} {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Time */}
        <div className={s.field}>
          <label className={s.label}>Time Range</label>
          <div className={s.timeRow}>
            <div className={s.timeField}>
              <span className={s.timeFieldLabel}>Start</span>
              <input className={s.input} type="time" value={startTime}
                onChange={(e) => handleStartChange(e.target.value)} />
            </div>
            <div className={s.timeSep}>→</div>
            <div className={s.timeField}>
              <span className={s.timeFieldLabel}>End</span>
              <input className={s.input} type="time" value={endTime}
                onChange={(e) => handleEndChange(e.target.value)} />
            </div>
          </div>
          {/* Overlap warning — shown as you type, before submit */}
          {overlapWarn && (
            <div className={s.overlapWarn}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="12" height="12">
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
              {overlapWarn}
            </div>
          )}
        </div>

        {/* Icon */}
        <div className={s.field}>
          <label className={s.label}>Icon</label>
          <div className={s.emojiGrid}>
            {EMOJIS.map((e) => (
              <button
                key={e}
                className={`${s.emojiBtn} ${icon === e ? s.emojiBtnSel : ''}`}
                onClick={() => setIcon(e)}
              >{e}</button>
            ))}
          </div>
        </div>

        {error && <p className={s.error}>{error}</p>}

        {/* Actions */}
        <div className={s.btnRow}>
          <button className={s.btnGhost} onClick={handleClose}>Cancel</button>
          <button className={s.btnPrimary} onClick={handleSubmit}>Add Block</button>
        </div>
      </div>
    </Sheet>
  )
}
