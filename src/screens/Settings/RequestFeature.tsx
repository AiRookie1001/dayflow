/* ============================================================
   DayFlow — RequestFeature
   Users can submit feature requests with a title + description.
   Saved to localStorage so the developer can retrieve them.
   ============================================================ */
import { useState } from 'react'
import { Sheet } from '@components/ui/Sheet'
import s from './RequestFeature.module.css'

interface RequestFeatureProps {
  open:      boolean
  onClose:   () => void
  onSuccess: () => void
}

const CATEGORIES = ['New Feature', 'Improvement', 'Bug Report', 'Other']

export function RequestFeature({ open, onClose, onSuccess }: RequestFeatureProps) {
  const [title,    setTitle]    = useState('')
  const [desc,     setDesc]     = useState('')
  const [category, setCategory] = useState('New Feature')
  const [error,    setError]    = useState('')
  const [sending,  setSending]  = useState(false)

  function reset() {
    setTitle(''); setDesc(''); setCategory('New Feature'); setError('')
  }

  function handleClose() { reset(); onClose() }

  async function handleSubmit() {
    if (!title.trim()) { setError('Please enter a title for your request'); return }
    if (!desc.trim())  { setError('Please describe what you want'); return }

    setSending(true)

    // Save to localStorage so developer can retrieve later
    const request = {
      id:        crypto.randomUUID(),
      title:     title.trim(),
      desc:      desc.trim(),
      category,
      timestamp: new Date().toISOString(),
    }

    try {
      const existing = JSON.parse(localStorage.getItem('dayflow_requests') ?? '[]')
      existing.push(request)
      localStorage.setItem('dayflow_requests', JSON.stringify(existing))
      // Also log to console so developer can see during dev
      console.log('[DayFlow] Feature request submitted:', request)
    } catch {
      // Silently handle storage errors
    }

    // Small delay for UX
    await new Promise((r) => setTimeout(r, 600))
    setSending(false)
    reset()
    onSuccess()
  }

  return (
    <Sheet open={open} onClose={handleClose} title="Request a Feature">
      <div className={s.body}>

        <div className={s.intro}>
          <p className={s.introText}>
            Got an idea? Something you wish DayFlow could do? Tell the developer — 
            every request is read.
          </p>
        </div>

        {/* Category chips */}
        <div className={s.field}>
          <label className={s.label}>Type</label>
          <div className={s.chips}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`${s.chip} ${category === cat ? s.chipActive : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat === 'New Feature'  && '✨ '}
                {cat === 'Improvement' && '🔧 '}
                {cat === 'Bug Report'  && '🐛 '}
                {cat === 'Other'       && '💬 '}
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Title */}
        <div className={s.field}>
          <label className={s.label}>Title <span className={s.required}>*</span></label>
          <input
            className={s.input}
            type="text"
            placeholder="e.g. Repeat blocks daily"
            value={title}
            maxLength={80}
            onChange={(e) => { setTitle(e.target.value); setError('') }}
            autoFocus
          />
          <span className={s.charCount}>{title.length}/80</span>
        </div>

        {/* Description */}
        <div className={s.field}>
          <label className={s.label}>Description <span className={s.required}>*</span></label>
          <textarea
            className={s.textarea}
            placeholder="Describe what you want and why it would be useful..."
            value={desc}
            maxLength={500}
            onChange={(e) => { setDesc(e.target.value); setError('') }}
            rows={4}
          />
          <span className={s.charCount}>{desc.length}/500</span>
        </div>

        {error && <p className={s.error}>{error}</p>}

        <div className={s.btnRow}>
          <button className={s.btnGhost} onClick={handleClose} disabled={sending}>
            Cancel
          </button>
          <button
            className={`${s.btnPrimary} ${sending ? s.btnSending : ''}`}
            onClick={handleSubmit}
            disabled={sending}
          >
            {sending ? 'Sending…' : 'Send Request'}
          </button>
        </div>

      </div>
    </Sheet>
  )
}
