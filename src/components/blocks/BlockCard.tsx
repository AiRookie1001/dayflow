import { useMemo } from 'react'
import type { TimeBlock, CategoryMeta } from '@/types'
import { getDuration, formatTime } from '@utils/blockUtils'
import { SubtaskItem } from './SubtaskItem'
import s from './BlockCard.module.css'

interface BlockCardProps {
  block:        TimeBlock
  category:     CategoryMeta
  onToggle:     (id: string) => void
  onCheck:      (blockId: string, subtaskId: string) => void
  onClick:      (blockId: string) => void
  onAddSubtask: (blockId: string) => void
  onComplete:   (blockId: string) => void
}

/** Sort subtasks by startTime ascending; null startTimes go last */
function sortSubtasks(subtasks: TimeBlock['subtasks']) {
  return [...subtasks].sort((a, b) => {
    if (!a.startTime && !b.startTime) return 0
    if (!a.startTime) return 1
    if (!b.startTime) return -1
    const [ah, am] = a.startTime.split(':').map(Number)
    const [bh, bm] = b.startTime.split(':').map(Number)
    return (ah * 60 + am) - (bh * 60 + bm)
  })
}

export function BlockCard({
  block, category, onToggle, onCheck, onClick, onAddSubtask, onComplete,
}: BlockCardProps) {
  const done  = block.subtasks.filter((s) => s.done).length
  const total = block.subtasks.length
  const dur   = getDuration(block.startTime, block.endTime)

  // Sort subtasks chronologically, memoised so it doesn't recompute every render
  const sortedSubtasks = useMemo(() => sortSubtasks(block.subtasks), [block.subtasks])

  const isNoSubtaskDone = total === 0 && block.done

  return (
    <div
      className={`${s.card} ${isNoSubtaskDone ? s.cardDone : ''}`}
      style={{
        '--cat-color': category.color,
        '--cat-bg':    category.bgColor,
      } as React.CSSProperties}
    >
      <div className={s.header}>
        <div className={s.headerLeft} onClick={() => onClick(block.id)}>
          <div className={s.badge}>
            <span className={s.badgeDot} />
            {category.name}
          </div>
          <div className={`${s.title} ${isNoSubtaskDone ? s.titleDone : ''}`}>
            {block.icon} {block.title}
          </div>
          <div className={s.time}>
            {formatTime(block.startTime)} – {formatTime(block.endTime)}
          </div>
        </div>

        <div className={s.headerRight}>
          <span className={s.dur}>{dur}</span>

          {/* No subtasks → show complete toggle button */}
          {total === 0 && (
            <button
              className={`${s.completeBtn} ${block.done ? s.completeBtnDone : ''}`}
              onClick={(e) => { e.stopPropagation(); onComplete(block.id) }}
              aria-label={block.done ? 'Mark incomplete' : 'Mark complete'}
            >
              {block.done
                ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9"/></svg>
              }
            </button>
          )}

          {/* Has subtasks → show progress + expand chevron */}
          {total > 0 && (
            <>
              <span className={s.progress}>{done}/{total}</span>
              <button
                className={`${s.chevBtn} ${block.expanded ? s.chevOpen : ''}`}
                onClick={(e) => { e.stopPropagation(); onToggle(block.id) }}
                aria-label={block.expanded ? 'Collapse' : 'Expand'}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Subtasks panel — only for blocks with subtasks */}
      {total > 0 && (
        <div className={`${s.subtasks} ${block.expanded ? s.subtasksOpen : ''}`}>
          <div className={s.divider} />
          {sortedSubtasks.map((st) => (
            <SubtaskItem
              key={st.id}
              subtask={st}
              blockId={block.id}
              onToggle={() => onCheck(block.id, st.id)}
            />
          ))}
          <button className={s.addSubtask} onClick={() => onAddSubtask(block.id)}>
            <span className={s.addSubtaskIcon}>+</span>
            Add subtask
          </button>
        </div>
      )}
    </div>
  )
}
