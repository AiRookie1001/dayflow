import { useState } from 'react'
import { useDayStore } from '@store/useDayStore'
import { useRouter } from '@hooks/useRouter'
import { useToast } from '@hooks/useToast'
import { Sheet } from '@components/ui/Sheet'
import { EditBlock } from '@components/blocks/EditBlock'
import { getDuration, formatTime, getBlockProgress } from '@utils/blockUtils'
import s from './BlockDetail.module.css'

export function BlockDetail() {
  const { pop, params } = useRouter()
  const { show }        = useToast()
  const blockId         = params.blockId ?? ''

  const {
    blocks, getCategory,
    toggleSubtaskDone, deleteBlock,
    addSubtask, addLink, deleteSubtask,
    duplicateBlock,
  } = useDayStore()

  const block = blocks.find((b) => b.id === blockId)

  const [addSubOpen,    setAddSubOpen]    = useState(false)
  const [editOpen,      setEditOpen]      = useState(false)
  const [dupOpen,       setDupOpen]       = useState(false)
  const [dupDate,       setDupDate]       = useState('')
  const [subName,       setSubName]       = useState('')
  const [subStart,      setSubStart]      = useState('')
  const [subEnd,        setSubEnd]        = useState('')
  const [subLink,       setSubLink]       = useState('')
  const [subLinkLabel,  setSubLinkLabel]  = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  if (!block) {
    return (
      <div className={s.root}>
        <div className={s.notFound}>
          <p>Block not found</p>
          <button className={s.backBtn} onClick={pop}>← Back</button>
        </div>
      </div>
    )
  }

  const category = getCategory(block.categoryId)
  const progress = getBlockProgress(block)
  const done     = block.subtasks.filter((st) => st.done).length
  const total    = block.subtasks.length

  function handleDelete() {
    if (!block) return
    if (!confirmDelete) { setConfirmDelete(true); return }
    deleteBlock(block.id)
    show('Block deleted', 'info')
    pop()
  }

  function openDuplicate() {
    if (!block) return
    setDupDate(block.date)
    setDupOpen(true)
  }

  function handleDuplicate() {
    if (!block || !dupDate) return
    duplicateBlock(block.id, dupDate)
    setDupOpen(false)
    show(`"${block.title}" duplicated ✓`)
    pop()
  }

  function handleAddSubtask() {
    if (!subName.trim() || !block) return
    const id = addSubtask(block.id, {
      name:      subName.trim(),
      startTime: subStart || null,
      endTime:   subEnd   || null,
    })
    if (subLink.trim()) {
      let label = subLinkLabel.trim()
      if (!label) {
        try { label = new URL(subLink.trim()).hostname } catch { label = subLink.trim() }
      }
      addLink(block.id, id, { url: subLink.trim(), label })
    }
    setSubName(''); setSubStart(''); setSubEnd(''); setSubLink(''); setSubLinkLabel('')
    setAddSubOpen(false)
    show('Subtask added ✓')
  }

  return (
    <div className={s.root}>
      {/* Header */}
      <div className={s.header}>
        <button className={s.backBtn} onClick={pop} aria-label="Go back">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <div className={s.headerActions}>
          <button className={s.actionBtn} onClick={openDuplicate}>
            📋 Duplicate
          </button>
          <button className={s.actionBtn} onClick={() => setEditOpen(true)}>
            ✏️ Edit
          </button>
          <button
            className={`${s.actionBtn} ${confirmDelete ? s.actionBtnDanger : ''}`}
            onClick={handleDelete}
          >
            {confirmDelete ? '⚠ Confirm?' : '🗑 Delete'}
          </button>
        </div>
      </div>

      <div className={s.scroll}>
        {/* Block info */}
        <div className={s.info}>
          <div className={s.catBadge} style={{ background: category.bgColor, color: category.color }}>
            <span className={s.catDot} style={{ background: category.color }} />
            {category.name}
          </div>
          <h1 className={s.title}>{block.icon} {block.title}</h1>
          <div className={s.timeMeta}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="14" height="14">
              <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
            </svg>
            <span>{formatTime(block.startTime)} → {formatTime(block.endTime)}</span>
            <span className={s.durChip}>{getDuration(block.startTime, block.endTime)}</span>
          </div>
          {total > 0 && (
            <div className={s.progressWrap}>
              <div className={s.progressLabel}>
                <span>Subtasks</span>
                <strong style={{ color: 'var(--green)' }}>{done} / {total} done</strong>
              </div>
              <div className={s.progressBar}>
                <div className={s.progressFill} style={{ width: `${progress}%`, background: 'var(--green)' }} />
              </div>
            </div>
          )}
        </div>

        <div className={s.sectionHd}>Subtasks</div>

        {block.subtasks.length === 0 && (
          <p className={s.noSubs}>No subtasks yet. Add one below.</p>
        )}

        {block.subtasks.map((st) => (
          <div key={st.id} className={s.subCard}>
            <button
              className={`${s.subCheck} ${st.done ? s.subCheckDone : ''}`}
              onClick={() => toggleSubtaskDone(block.id, st.id)}
            />
            <div className={s.subBody}>
              <span className={`${s.subName} ${st.done ? s.subNameDone : ''}`}>{st.name}</span>
              {(st.startTime || st.endTime) && (
                <div className={s.subTime}>
                  {st.startTime && formatTime(st.startTime)}
                  {st.startTime && st.endTime && ' – '}
                  {st.endTime && formatTime(st.endTime)}
                </div>
              )}
              {st.links.map((lk) => (
                <a key={lk.id} className={s.subLink} href={lk.url} target="_blank" rel="noopener noreferrer">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="9" height="9">
                    <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
                    <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
                  </svg>
                  {lk.label}
                </a>
              ))}
            </div>
            <button className={s.subDelete}
              onClick={() => { deleteSubtask(block.id, st.id); show('Subtask removed', 'info') }}>✕</button>
          </div>
        ))}

        <button className={s.addSubCard} onClick={() => setAddSubOpen(true)}>
          <div className={s.addSubIcon}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="13" height="13">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </div>
          <span>Add subtask…</span>
        </button>
      </div>

      {/* Add Subtask Sheet */}
      <Sheet open={addSubOpen} onClose={() => setAddSubOpen(false)} title="Add Subtask">
        <div className={s.subSheetBody}>
          <div className={s.field}>
            <label className={s.fieldLabel}>Subtask Name</label>
            <input className={s.fieldInput} type="text" placeholder="e.g. Listen to episode 42"
              value={subName} onChange={(e) => setSubName(e.target.value)} autoFocus />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Time (optional)</label>
            <div className={s.timeRow}>
              <input className={s.fieldInput} type="time" value={subStart} onChange={(e) => setSubStart(e.target.value)} />
              <span className={s.timeSep}>→</span>
              <input className={s.fieldInput} type="time" value={subEnd} onChange={(e) => setSubEnd(e.target.value)} />
            </div>
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Resource URL (optional)</label>
            <input className={s.fieldInput} type="url" placeholder="https://…"
              value={subLink} onChange={(e) => setSubLink(e.target.value)} />
          </div>
          {subLink && (
            <div className={s.field}>
              <label className={s.fieldLabel}>Link Label</label>
              <input className={s.fieldInput} type="text" placeholder="e.g. News in Slow French"
                value={subLinkLabel} onChange={(e) => setSubLinkLabel(e.target.value)} />
            </div>
          )}
          <div className={s.btnRow}>
            <button className={s.btnGhost} onClick={() => setAddSubOpen(false)}>Cancel</button>
            <button className={s.btnPrimary} onClick={handleAddSubtask}>Add Subtask</button>
          </div>
        </div>
      </Sheet>

      {/* Duplicate Block Sheet */}
      <Sheet open={dupOpen} onClose={() => setDupOpen(false)} title="Duplicate Block">
        <div className={s.subSheetBody}>
          <div className={s.dupPreview}>
            <span className={s.dupIcon}>{block.icon}</span>
            <div className={s.dupInfo}>
              <div className={s.dupTitle}>{block.title}</div>
              <div className={s.dupMeta}>{block.startTime} – {block.endTime}</div>
            </div>
          </div>

          <div className={s.field}>
            <label className={s.fieldLabel}>Copy to date</label>
            <input
              className={s.fieldInput}
              type="date"
              value={dupDate}
              onChange={(e) => setDupDate(e.target.value)}
            />
          </div>

          <p className={s.dupNote}>
            The block and all its subtasks will be copied to the selected day. Subtasks will be reset to incomplete.
          </p>

          <div className={s.btnRow}>
            <button className={s.btnGhost} onClick={() => setDupOpen(false)}>Cancel</button>
            <button className={s.btnPrimary} onClick={handleDuplicate}>Duplicate →</button>
          </div>
        </div>
      </Sheet>

      {/* Edit Block Sheet */}
      <EditBlock
        open={editOpen}
        block={block}
        onClose={() => setEditOpen(false)}
        onSuccess={(msg) => { setEditOpen(false); show(msg) }}
      />
    </div>
  )
}
