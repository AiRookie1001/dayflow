import { useState } from 'react'
import { useRouter } from '@hooks/useRouter'
import { useCalendar } from '@hooks/useCalendar'
import { BottomNav } from '@components/ui/BottomNav'
import { FAB } from '@components/ui/FAB'
import { AddBlock } from '@screens/AddBlock/AddBlock'
import { useToast } from '@hooks/useToast'
import { useDayStore } from '@store/useDayStore'
import s from './EmptyDay.module.css'

const TEMPLATES = [
  { label: '🇫🇷 Language Day', catId: 'lang' },
  { label: '💻 Work Sprint',   catId: 'work' },
  { label: '🏋️ Active Day',   catId: 'body' },
  { label: '🧘 Rest Day',      catId: 'rest' },
]

export function EmptyDay() {
  const { push, screen } = useRouter()
  const { show }         = useToast()
  const cal              = useCalendar()
  const { selectedDate } = useDayStore()
  const [addOpen, setAddOpen] = useState(false)

  return (
    <div className={s.root}>

      {/* ── Scrollable area ── */}
      <div className={s.scroll}>
        <div className={s.header}>
          <h1 className={s.heading}>
            {cal.dayLabel},<br /><em>Alex.</em>
          </h1>
          <p className={s.sub}>Nothing scheduled yet</p>
        </div>

        <div className={s.body}>
          <div className={s.illus}>📋</div>
          <h2 className={s.emptyTitle}>A blank slate</h2>
          <p className={s.emptyDesc}>
            Your day is yours to design. Add a time block to start building your schedule.
          </p>
          <button className={s.cta} onClick={() => setAddOpen(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="16" height="16">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add First Block
          </button>

          <div className={s.templates}>
            <div className={s.templatesLabel}>Quick templates</div>
            <div className={s.templateChips}>
              {TEMPLATES.map((t) => (
                <button key={t.catId} className={s.templateChip}
                  onClick={() => show(`Template "${t.label}" — coming soon!`, 'info')}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style={{ height: 100 }} />
      </div>

      {/* ── FAB + Nav — outside scroll ── */}
      <FAB onClick={() => setAddOpen(true)} />
      <BottomNav active={screen} onNavigate={(sc) => push(sc)} onAdd={() => setAddOpen(true)} />

      <AddBlock
        open={addOpen}
        selectedDate={selectedDate}
        onClose={() => setAddOpen(false)}
        onSuccess={(msg) => { setAddOpen(false); show(msg); push('today') }}
      />
    </div>
  )
}
