/* ============================================================
   DayFlow — Focus Screen (B + D merge)
   Top: ring + stats + category bar  (from B)
   Scroll: NOW card + upcoming + done  (from D)
   ============================================================ */
import { useState } from 'react'
import { useRouter } from '@hooks/useRouter'
import { useToast } from '@hooks/useToast'
import { useDayStore } from '@store/useDayStore'
import { useCalendar } from '@hooks/useCalendar'
import { useFocusData, formatMinsUntil, formatMinsLeft } from '@hooks/useFocusData'
import { BottomNav } from '@components/ui/BottomNav'
import { AddBlock } from '@screens/AddBlock/AddBlock'
import s from './Focus.module.css'

// ── Sub-components ────────────────────────────────────────

function RingProgress({ pct }: { pct: number }) {
  const r         = 29
  const circ      = 2 * Math.PI * r          // ≈ 182
  const dashOffset = circ * (1 - pct / 100)
  return (
    <div className={s.ringWrap}>
      <svg viewBox="0 0 68 68" className={s.ringSvg}>
        <circle className={s.ringTrack} cx="34" cy="34" r={r} />
        <circle
          className={s.ringFill}
          cx="34" cy="34" r={r}
          style={{ strokeDasharray: circ, strokeDashoffset: dashOffset }}
        />
      </svg>
      <div className={s.ringCenter}>
        <span className={s.ringPct}>{pct}%</span>
        <span className={s.ringLbl}>done</span>
      </div>
    </div>
  )
}

function CategoryBar({ slices }: { slices: Array<{ categoryId: string; color: string; pct: number; name: string; minutes: number }> }) {
  return (
    <div className={s.catSection}>
      <div className={s.catBar}>
        {slices.map((sl) => (
          <div
            key={sl.categoryId}
            className={s.catSeg}
            style={{ background: sl.color, width: `${sl.pct}%` }}
            title={`${sl.name}: ${sl.minutes}m`}
          />
        ))}
      </div>
      <div className={s.catLegend}>
        {slices.map((sl) => (
          <div key={sl.categoryId} className={s.catItem}>
            <div className={s.catDot} style={{ background: sl.color }} />
            <span>{sl.name} {sl.minutes >= 60 ? `${Math.round(sl.minutes / 60 * 10) / 10}h` : `${sl.minutes}m`}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function SectionDivider({ label }: { label: string }) {
  return (
    <div className={s.sectionDiv}>
      <div className={s.divLine} />
      <span className={s.divLabel}>{label}</span>
      <div className={s.divLine} />
    </div>
  )
}

// ── Main Screen ───────────────────────────────────────────

export function Focus() {
  const { push, screen }             = useRouter()
  const { show }                     = useToast()
  const { selectedDate, setSelectedDate, userName } = useDayStore()
  const cal                          = useCalendar()
  const focus                        = useFocusData()

  const [addOpen, setAddOpen] = useState(false)

  function goToRealToday() {
    const today = new Date().toISOString().slice(0, 10)
    setSelectedDate(today)
    push('today')
  }
  // ── No blocks ──
  if (focus.kind === 'no-blocks') {
    return (
      <div className={s.root}>
        <div className={s.scroll}>
          <div className={s.emptyState}>
            <div className={s.emptyIcon}>📋</div>
            <h2 className={s.emptyTitle}>{cal.dayLabel}</h2>
            <p className={s.emptyDesc}>No blocks planned. Add some to let Focus guide you through the day.</p>
            <button className={s.emptyBtn} onClick={() => setAddOpen(true)}>
              + Add First Block
            </button>
          </div>
        </div>
        <BottomNav active={screen} onNavigate={(sc) => push(sc)} onAdd={() => setAddOpen(true)} />
        <AddBlock open={addOpen} selectedDate={selectedDate}
          onClose={() => setAddOpen(false)}
          onSuccess={(msg) => { setAddOpen(false); show(msg) }} />
      </div>
    )
  }

  // ── All complete ──
  if (focus.kind === 'complete') {
    return (
      <div className={s.root}>
        <div className={s.scroll}>
          <div className={s.completeState}>
            <div className={s.completeRing}>
              <RingProgress pct={100} />
            </div>
            <div className={s.completeTrophy}>🎉</div>
            <h2 className={s.completeTitle}>Day complete!</h2>
            <p className={s.completeDesc}>You finished all {focus.blocksTotal} blocks. Great work.</p>
            <button className={s.completeBtn} onClick={goToRealToday}>
              View Today →
            </button>
          </div>
        </div>
        <BottomNav active={screen} onNavigate={(sc) => push(sc)} onAdd={() => setAddOpen(true)} />
        <AddBlock open={addOpen} selectedDate={selectedDate}
          onClose={() => setAddOpen(false)}
          onSuccess={(msg) => { setAddOpen(false); show(msg) }} />
      </div>
    )
  }

  const { catSlices, progressPct, blocksTotal, blocksDone, plannedMin, remainingMin, nowTag } = focus

  // ── Format planned time ──
  const fmtMin = (m: number) => m >= 60
    ? `${Math.floor(m / 60)}h${m % 60 > 0 ? ` ${m % 60}m` : ''}`
    : `${m}m`

  return (
    <div className={s.root}>

      {/* ══════════════════════════════
          FIXED TOP — ring + stats + bar
      ══════════════════════════════ */}
      <div className={s.fixedTop}>

        {/* Greeting */}
        <div className={s.greeting}>
          <h1 className={s.greetTitle}>
            {cal.isSelectedToday ? 'Focus,' : cal.dayLabel + ','} <em>{userName}.</em>
          </h1>
          <p className={s.greetSub}>
            {focus.kind === 'active'
              ? `Now: ${focus.current.block.icon} ${focus.current.block.title}`
              : focus.kind === 'between' && focus.minsUntilNext > 0
                ? `Next up in ${formatMinsUntil(focus.minsUntilNext).replace('in ', '')}`
                : focus.kind === 'between' && focus.minsUntilNext === -1
                  ? `${focus.missed.length + 1} block${focus.missed.length + 1 !== 1 ? 's' : ''} not completed`
                  : focus.kind === 'between' && focus.minsUntilNext === 0
                    ? `${focus.upcoming.length + 1} block${focus.upcoming.length + 1 !== 1 ? 's' : ''} planned`
                    : cal.isSelectedToday ? 'Looking good today' : `${focus.blocksTotal} blocks`
            }
          </p>
        </div>

        {/* Ring + 4 stat chips */}
        <div className={s.ringRow}>
          <RingProgress pct={progressPct} />
          <div className={s.statsGrid}>
            <div className={s.statCell}>
              <div className={s.statVal}>{blocksTotal}</div>
              <div className={s.statLbl}>Blocks</div>
            </div>
            <div className={s.statCell}>
              <div className={s.statVal}>{fmtMin(plannedMin)}</div>
              <div className={s.statLbl}>Planned</div>
            </div>
            <div className={s.statCell}>
              <div className={s.statVal}>{blocksDone}</div>
              <div className={s.statLbl}>Done</div>
            </div>
            <div className={s.statCell}>
              <div className={s.statVal}>{fmtMin(remainingMin)}</div>
              <div className={s.statLbl}>Left</div>
            </div>
          </div>
        </div>

        {/* Category bar */}
        <CategoryBar slices={catSlices} />
      </div>

      {/* ══════════════════════════════
          SCROLLABLE — now / upcoming / done
      ══════════════════════════════ */}
      <div className={s.scroll}>

        {/* ── NOW CARD (active block) ── */}
        {focus.kind === 'active' && (() => {
          const { current } = focus
          const minsLeft = Math.max(0, Math.floor(
            (parseInt(current.block.endTime.split(':')[0]) * 60 +
             parseInt(current.block.endTime.split(':')[1])) - 
            (parseInt(nowTag.split(':')[0]) * 60 + parseInt(nowTag.split(':')[1]))
          ))
          return (
            <>
              <SectionDivider label="Right now" />
              <div className={s.nowCard}>
                <div className={s.nowCardTop}>
                  <div className={s.nowLive}>
                    <div className={s.nowDot} />
                    Happening now
                  </div>
                  <div className={s.nowCountdown}>{formatMinsLeft(minsLeft)}</div>
                </div>
                <div className={s.nowCardBody}>
                  <div className={s.nowCat} style={{ color: current.category.color }}>
                    <div className={s.nowCatDot} style={{ background: current.category.color }} />
                    {current.category.name}
                  </div>
                  <div className={s.nowName}>{current.block.icon} {current.block.title}</div>
                  <div className={s.nowTime}>
                    {current.block.startTime} – {current.block.endTime}
                  </div>

                  {/* Subtask progress */}
                  {current.block.subtasks.length > 0 && (
                    <div className={s.nowProg}>
                      <div className={s.nowProgBar}>
                        <div
                          className={s.nowProgFill}
                          style={{ width: `${current.progressPct}%` }}
                        />
                      </div>
                      <div className={s.nowProgLabel}>
                        <span>Subtasks</span>
                        <strong>
                          {current.block.subtasks.filter((st) => st.done).length}
                          /{current.block.subtasks.length} done
                        </strong>
                      </div>
                    </div>
                  )}

                  {/* Active subtask */}
                  {current.activeSubtask && (
                    <div className={s.nowActiveSub}>
                      <span className={s.nowSubArrow}>↗</span>
                      <span className={s.nowSubName}>{current.activeSubtask.name}</span>
                      {current.activeSubtask.startTime && (
                        <span className={s.nowSubTime}>{current.activeSubtask.startTime}</span>
                      )}
                    </div>
                  )}

                  {/* No subtask complete button */}
                  {current.block.subtasks.length === 0 && (
                    <div className={s.nowNoSub}>
                      Tap the block card in Today to mark complete
                    </div>
                  )}
                </div>
              </div>
            </>
          )
        })()}

        {/* ── BETWEEN / NOT TODAY — Next Up card ── */}
        {focus.kind === 'between' && (() => {
          const mins = focus.minsUntilNext
          const isPast   = mins === -1
          const isFuture = mins === 0
          const label = isPast
            ? 'Not completed'
            : isFuture
              ? 'Next up'
              : `Next up ${formatMinsUntil(mins)}`
          return (
            <>
              <SectionDivider label={label} />
              <div className={s.nextCard}>
                <div
                  className={s.nextColorBar}
                  style={{ background: focus.nextUp.category.color }}
                />
                <div className={s.nextBody}>
                  <div className={s.nextCat} style={{ color: focus.nextUp.category.color }}>
                    {focus.nextUp.category.name}
                  </div>
                  <div className={s.nextName}>
                    {focus.nextUp.block.icon} {focus.nextUp.block.title}
                  </div>
                  <div className={s.nextTime}>
                    {focus.nextUp.block.startTime} – {focus.nextUp.block.endTime}
                    {focus.nextUp.block.subtasks.length > 0 && ` · ${focus.nextUp.block.subtasks.length} subtasks`}
                  </div>
                </div>
                {!isPast && mins > 0 && mins <= 15 && (
                  <div className={s.nextUrgent}>{formatMinsUntil(mins)}</div>
                )}
                {isPast && (
                  <div className={s.nextMissed}>Missed</div>
                )}
              </div>
            </>
          )
        })()}

        {/* ── UPCOMING LIST ── */}
        {((focus.kind === 'active' && focus.upcoming.length > 0) ||
          (focus.kind === 'between' && focus.upcoming.length > 0)) && (
          <>
            <SectionDivider label="Coming up" />
            <div className={s.upcomingList}>
              {focus.upcoming.map((w) => {
                const isToday = selectedDate === new Date().toISOString().slice(0, 10)
                const nowM    = parseInt(nowTag.split(':')[0]) * 60 + parseInt(nowTag.split(':')[1])
                const startM  = parseInt(w.block.startTime.split(':')[0]) * 60 + parseInt(w.block.startTime.split(':')[1])
                const minsUntil = Math.max(0, startM - nowM)
                const isSoon  = isToday && minsUntil <= 15
                return (
                  <div key={w.block.id} className={s.upItem} onClick={() => push('today')}>
                    <div className={s.upBar} style={{ background: w.category.color }} />
                    <div className={s.upBody}>
                      <div className={s.upName}>{w.block.icon} {w.block.title}</div>
                      <div className={s.upMeta}>
                        {w.block.startTime} – {w.block.endTime}
                        {w.block.subtasks.length > 0 && ` · ${w.block.subtasks.length} subtasks`}
                      </div>
                    </div>
                    {isToday && (
                      <div className={`${s.upIn} ${isSoon ? s.upInSoon : ''}`}>
                        {formatMinsUntil(minsUntil)}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </>
        )}

        {/* ── MISSED LIST — past but not checked off ── */}
        {((focus.kind === 'active' && focus.missed.length > 0) ||
          (focus.kind === 'between' && focus.missed.length > 0)) && (
          <>
            <SectionDivider label="Missed" />
            <div className={s.doneList}>
              {(focus.kind === 'active' ? focus.missed : focus.missed).map((w) => (
                <div key={w.block.id} className={s.missedItem} onClick={() => push('today')}>
                  <div className={s.missedDot} />
                  <div className={s.doneBody}>
                    <div className={s.missedName}>{w.block.icon} {w.block.title}</div>
                    <div className={s.doneMeta}>{w.block.startTime} – {w.block.endTime} · not completed</div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ── COMPLETED LIST ── */}
        {((focus.kind === 'active' && focus.done.length > 0) ||
          (focus.kind === 'between' && focus.done.length > 0)) && (
          <>
            <SectionDivider label="Completed" />
            <div className={s.doneList}>
              {(focus.kind === 'active' ? focus.done : focus.done).map((w) => (
                <div key={w.block.id} className={s.doneItem}>
                  <div className={s.doneCheck}>✓</div>
                  <div className={s.doneBody}>
                    <div className={s.doneName}>{w.block.icon} {w.block.title}</div>
                    <div className={s.doneMeta}>{w.block.startTime} – {w.block.endTime}</div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <div style={{ height: 24 }} />
      </div>

      {/* ══════════════════════════════
          FIXED NAV
      ══════════════════════════════ */}
      <BottomNav active={screen} onNavigate={(sc) => push(sc)} onAdd={() => setAddOpen(true)} />

      <AddBlock
        open={addOpen}
        selectedDate={selectedDate}
        onClose={() => setAddOpen(false)}
        onSuccess={(msg) => { setAddOpen(false); show(msg) }}
      />
    </div>
  )
}
