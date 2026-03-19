import type { Screen } from '@/types'
import s from './BottomNav.module.css'

interface BottomNavProps {
  active:     Screen
  onNavigate: (screen: Screen) => void
  onAdd:      () => void
}

const CalIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8"  y1="2" x2="8"  y2="6" />
    <line x1="3"  y1="10" x2="21" y2="10" />
  </svg>
)
const FocusIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <line x1="18" y1="20" x2="18" y2="10" />
    <line x1="12" y1="20" x2="12" y2="4" />
    <line x1="6"  y1="20" x2="6"  y2="14" />
  </svg>
)
const SettingsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
  </svg>
)

export function BottomNav({ active, onNavigate, onAdd }: BottomNavProps) {
  const isToday = active === 'today' || active === 'block-detail'

  return (
    <nav className={s.nav}>
      {/* Left — Today */}
      <button
        className={`${s.item} ${isToday ? s.active : ''}`}
        onClick={() => onNavigate('today')}
      >
        <span className={s.icon}><CalIcon /></span>
        <span className={s.label}>Today</span>
      </button>

      {/* Left-mid — Focus */}
      <button
        className={`${s.item} ${active === 'empty' || active === 'focus' ? s.active : ''}`}
        onClick={() => onNavigate('focus')}
      >
        <span className={s.icon}><FocusIcon /></span>
        <span className={s.label}>Focus</span>
      </button>

      {/* Centre — Add FAB */}
      <button className={s.fab} onClick={onAdd} aria-label="Add new block">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5"  y1="12" x2="19" y2="12" />
        </svg>
      </button>

      {/* Right-mid — placeholder for symmetry */}
      <button className={s.item} style={{ visibility: 'hidden' }}>
        <span className={s.icon}><FocusIcon /></span>
        <span className={s.label}>‎</span>
      </button>

      {/* Right — Settings */}
      <button
        className={`${s.item} ${active === 'settings' ? s.active : ''}`}
        onClick={() => onNavigate('settings')}
      >
        <span className={s.icon}><SettingsIcon /></span>
        <span className={s.label}>Settings</span>
      </button>
    </nav>
  )
}
