import { useState, useRef, useEffect } from 'react'
import { useDayStore } from '@store/useDayStore'
import type { Subtask } from '@/types'
import { formatTime } from '@utils/blockUtils'
import s from './SubtaskItem.module.css'

interface SubtaskItemProps {
  subtask:  Subtask
  blockId:  string
  onToggle: () => void
}

export function SubtaskItem({ subtask, blockId, onToggle }: SubtaskItemProps) {
  const { updateSubtask, deleteSubtask } = useDayStore()

  const [editing,   setEditing]   = useState(false)
  const [editName,  setEditName]  = useState(subtask.name)
  const [editStart, setEditStart] = useState(subtask.startTime ?? '')
  const [editEnd,   setEditEnd]   = useState(subtask.endTime   ?? '')
  const inputRef = useRef<HTMLInputElement>(null)

  // Focus input when edit mode opens
  useEffect(() => {
    if (editing) inputRef.current?.focus()
  }, [editing])

  function handleSave() {
    if (!editName.trim()) return
    updateSubtask(blockId, subtask.id, {
      name:      editName.trim(),
      startTime: editStart || null,
      endTime:   editEnd   || null,
    })
    setEditing(false)
  }

  function handleCancel() {
    setEditName(subtask.name)
    setEditStart(subtask.startTime ?? '')
    setEditEnd(subtask.endTime ?? '')
    setEditing(false)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') handleSave()
    if (e.key === 'Escape') handleCancel()
  }

  // ── Edit mode ──
  if (editing) {
    return (
      <div className={s.editWrap}>
        <input
          ref={inputRef}
          className={s.editInput}
          value={editName}
          onChange={(e) => setEditName(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Subtask name"
        />
        <div className={s.editTimeRow}>
          <input
            className={s.editTimeInput}
            type="time"
            value={editStart}
            onChange={(e) => setEditStart(e.target.value)}
          />
          <span className={s.editTimeSep}>→</span>
          <input
            className={s.editTimeInput}
            type="time"
            value={editEnd}
            onChange={(e) => setEditEnd(e.target.value)}
          />
        </div>
        <div className={s.editActions}>
          <button
            className={s.editDelete}
            onClick={() => { deleteSubtask(blockId, subtask.id); setEditing(false) }}
          >Delete</button>
          <div className={s.editRight}>
            <button className={s.editCancel} onClick={handleCancel}>Cancel</button>
            <button className={s.editSave}   onClick={handleSave}>Save</button>
          </div>
        </div>
      </div>
    )
  }

  // ── View mode ──
  return (
    <div className={s.item}>
      <button
        className={`${s.check} ${subtask.done ? s.done : ''}`}
        onClick={onToggle}
        aria-label={subtask.done ? 'Mark undone' : 'Mark done'}
      />
      <div className={s.body}>
        <span className={`${s.name} ${subtask.done ? s.nameDone : ''}`}>
          {subtask.name}
        </span>

        {(subtask.startTime || subtask.endTime) && (
          <div className={s.time}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            {subtask.startTime && formatTime(subtask.startTime)}
            {subtask.startTime && subtask.endTime && ' – '}
            {subtask.endTime && formatTime(subtask.endTime)}
          </div>
        )}

        {subtask.links.map((link) => (
          <a
            key={link.id}
            className={s.link}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
            </svg>
            {link.label}
          </a>
        ))}
      </div>

      {/* Edit button — tap to enter edit mode */}
      <button
        className={s.editBtn}
        onClick={(e) => { e.stopPropagation(); setEditing(true) }}
        aria-label="Edit subtask"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
      </button>
    </div>
  )
}
