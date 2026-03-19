import { useState, useEffect } from 'react'
import { useDayStore } from '@store/useDayStore'
import { Sheet } from '@components/ui/Sheet'
import type { TimeBlock } from '@/types'
import s from '@screens/AddBlock/AddBlock.module.css'

const EMOJIS = ['🗣','📚','🎵','💬','✍️','🎯','🧩','🏋️','🧘','🍽','🥑','💻','📋','🎨','🌱','🔬','💡','🤝','🏃','📖']

interface EditBlockProps {
  open:     boolean
  block:    TimeBlock | null
  onClose:  () => void
  onSuccess:(msg: string) => void
}

export function EditBlock({ open, block, onClose, onSuccess }: EditBlockProps) {
  const { updateBlock, getAllCategories } = useDayStore()
  const categories = getAllCategories()

  const [title,      setTitle]      = useState('')
  const [icon,       setIcon]       = useState('📋')
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? 'work')
  const [startTime,  setStartTime]  = useState('09:00')
  const [endTime,    setEndTime]    = useState('10:00')
  const [error,      setError]      = useState('')

  // Populate fields when block changes
  useEffect(() => {
    if (block) {
      setTitle(block.title)
      setIcon(block.icon)
      setCategoryId(block.categoryId)
      setStartTime(block.startTime)
      setEndTime(block.endTime)
      setError('')
    }
  }, [block])

  function handleSubmit() {
    if (!title.trim())       { setError('Please enter a block title'); return }
    if (startTime >= endTime){ setError('End time must be after start time'); return }
    if (!block)              return

    updateBlock(block.id, { title: title.trim(), icon, categoryId, startTime, endTime })
    onSuccess(`"${title.trim()}" updated ✓`)
  }

  return (
    <Sheet open={open} onClose={onClose} title="Edit Block">
      <div className={s.body}>
        <div className={s.field}>
          <label className={s.label}>Block Title</label>
          <input className={s.input} type="text" placeholder="e.g. Learn French"
            value={title} onChange={(e) => { setTitle(e.target.value); setError('') }} autoFocus />
        </div>

        <div className={s.field}>
          <label className={s.label}>Category</label>
          <div className={s.catRow}>
            {categories.map((cat) => (
              <button
                key={cat.id}
                className={`${s.catChip} ${categoryId === cat.id ? s.catChipActive : ''}`}
                style={categoryId === cat.id ? { background: cat.bgColor, borderColor: cat.color, color: cat.color } : {}}
                onClick={() => setCategoryId(cat.id)}
              >{cat.icon} {cat.name}</button>
            ))}
          </div>
        </div>

        <div className={s.field}>
          <label className={s.label}>Time Range</label>
          <div className={s.timeRow}>
            <div className={s.timeField}>
              <span className={s.timeFieldLabel}>Start</span>
              <input className={s.input} type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            </div>
            <div className={s.timeSep}>→</div>
            <div className={s.timeField}>
              <span className={s.timeFieldLabel}>End</span>
              <input className={s.input} type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            </div>
          </div>
        </div>

        <div className={s.field}>
          <label className={s.label}>Icon</label>
          <div className={s.emojiGrid}>
            {EMOJIS.map((e) => (
              <button key={e} className={`${s.emojiBtn} ${icon === e ? s.emojiBtnSel : ''}`}
                onClick={() => setIcon(e)}>{e}</button>
            ))}
          </div>
        </div>

        {error && <p className={s.error}>{error}</p>}

        <div className={s.btnRow}>
          <button className={s.btnGhost} onClick={onClose}>Cancel</button>
          <button className={s.btnPrimary} onClick={handleSubmit}>Save Changes</button>
        </div>
      </div>
    </Sheet>
  )
}
