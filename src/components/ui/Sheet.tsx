/* ============================================================
   DayFlow — Sheet
   Bottom slide-up modal. Wraps any sheet content.
   ============================================================ */
import type { ReactNode } from 'react'
import s from './Sheet.module.css'

interface SheetProps {
  open:      boolean
  onClose:   () => void
  title?:    string
  children:  ReactNode
}

export function Sheet({ open, onClose, title, children }: SheetProps) {
  return (
    <div
      className={`${s.overlay} ${open ? s.open : ''}`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      aria-modal="true"
      role="dialog"
    >
      <div className={`${s.panel} ${open ? s.panelOpen : ''}`}>
        <div className={s.handle} />
        {title && <div className={s.title}>{title}</div>}
        {children}
      </div>
    </div>
  )
}
