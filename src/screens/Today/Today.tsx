import { useState } from 'react'
import { useDayStore } from '@store/useDayStore'
import { useCalendar } from '@hooks/useCalendar'
import { useClock } from '@hooks/useClock'
import { useAutoScroll } from '@hooks/useAutoScroll'
import { useToast } from '@hooks/useToast'
import { useRouter } from '@hooks/useRouter'
import { WeekStrip } from '@components/calendar/WeekStrip'
import { InlinePicker } from '@components/calendar/InlinePicker'
import { BlockCard } from '@components/blocks/BlockCard'
import { BottomNav } from '@components/ui/BottomNav'
import { AddBlock } from '@screens/AddBlock/AddBlock'
import s from './Today.module.css'

function timeToMin(t: string) {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

export function Today() {
  const { push, screen } = useRouter()
  const { show }         = useToast()
  const { nowTag }       = useClock()

  const {
    selectedDate, getBlocksForDate, getDaySummary,
    toggleBlockExpanded, toggleSubtaskDone, toggleBlockDone, getCategory,
    userName,
  } = useDayStore()

  const blocks  = getBlocksForDate(selectedDate)
  const summary = getDaySummary(selectedDate)
  const cal     = useCalendar()
  const scrollRef = useAutoScroll(true)

  const [addBlockOpen, setAddBlockOpen] = useState(false)

  const hour      = new Date().getHours()
  const greetWord = hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : 'Evening'
  const todayKey  = new Date().toISOString().slice(0, 10)
  const isToday   = selectedDate === todayKey
  const nowMin    = new Date().getHours() * 60 + new Date().getMinutes()

  return (
    <div className={s.root}>

      {/* ═══════════════════════════════
          ZONE 1 — FIXED HEADER
      ═══════════════════════════════ */}
      <div className={s.header}>

        {/* Compact one-line greeting */}
        <div className={s.greetRow}>
          <div>
            <h1 className={s.greeting}>
              {isToday ? `${greetWord}, ` : ''}<em>{userName}.</em>
            </h1>
            <p className={s.subline}>
              {cal.dayLabel} · {summary.totalBlocks === 0 ? 'No blocks yet' : `${summary.progressPct}% complete`}
            </p>
          </div>
        </div>

        {/* Week strip + inline picker */}
        <WeekStrip
          days={cal.weekDays}
          dayLabel={cal.dayLabel}
          onSelect={cal.selectDate}
          onShift={cal.shiftWeek}
          onLabelClick={cal.togglePicker}
          pickerOpen={cal.pickerOpen}
        />
        <InlinePicker
          open={cal.pickerOpen}
          monthLabel={cal.pickerMonthLabel}
          grid={cal.pickerMonthGrid}
          selectedKey={cal.selectedDateKey}
          onSelect={(key) => { cal.selectDate(key); cal.closePicker() }}
          onShiftMonth={cal.pickerShiftMonth}
          onToday={cal.jumpToToday}
        />

        {/* Progress bar */}
        <div className={s.progressWrap}>
          <div className={s.progressMeta}>
            <span>Day Progress</span>
            <strong>{summary.totalBlocks === 0 ? '—' : `${summary.progressPct}%`}</strong>
          </div>
          <div className={s.progressBar}>
            <div className={s.progressFill} style={{ width: `${summary.progressPct}%` }} />
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════
          ZONE 2 — SCROLLABLE TIMELINE
      ═══════════════════════════════ */}
      <div className={s.scroll} ref={scrollRef}>
        {blocks.length === 0 ? (
          <div className={s.empty}>
            <span>📋</span>
            <p>No blocks for this day</p>
            <button className={s.emptyBtn} onClick={() => setAddBlockOpen(true)}>
              + Add first block
            </button>
          </div>
        ) : (
          <div className={s.timeline}>
            <div className={s.timelineLine} />

            {blocks.map((block, i) => {
              const blockEndMin   = timeToMin(block.endTime)
              const prevEndMin    = i > 0 ? timeToMin(blocks[i - 1].endTime) : 0
              // Show now-line BEFORE this block if now falls:
              //   a) in the gap between prev block and this block, OR
              //   b) inside this block's own time range
              // Both cases = now >= prevEnd AND now < thisBlockEnd
              const showNowBefore = isToday && nowMin >= prevEndMin && nowMin < blockEndMin
              const isLast        = i === blocks.length - 1
              const showNowAfter  = isLast && isToday && nowMin >= blockEndMin

              return (
                <div key={block.id}>
                  {/* Now indicator — between blocks */}
                  {showNowBefore && (
                    <div className={s.nowRow}>
                      <div className={`${s.nowDot} animate-pulse`} />
                      <div className={s.nowLine} />
                      <span className={s.nowTag}>NOW · {nowTag}</span>
                    </div>
                  )}

                  <div className={s.tRow} style={{ animationDelay: `${i * 0.06 + 0.04}s` }}>
                    <div className={s.tLabel}>{block.startTime}</div>
                    <BlockCard
                      block={block}
                      category={getCategory(block.categoryId)}
                      onToggle={toggleBlockExpanded}
                      onCheck={toggleSubtaskDone}
                      onClick={(id) => push('block-detail', { blockId: id })}
                      onAddSubtask={(id) => push('block-detail', { blockId: id })}
                      onComplete={toggleBlockDone}
                    />
                  </div>

                  {/* Now indicator — after last block */}
                  {showNowAfter && (
                    <div className={s.nowRow}>
                      <div className={`${s.nowDot} animate-pulse`} />
                      <div className={s.nowLine} />
                      <span className={s.nowTag}>NOW · {nowTag}</span>
                    </div>
                  )}
                </div>
              )
            })}

            <div style={{ height: 32 }} />
          </div>
        )}
      </div>

      {/* ═══════════════════════════════
          ZONE 3 — FIXED NAV (with FAB)
      ═══════════════════════════════ */}
      <BottomNav
        active={screen}
        onNavigate={(sc) => push(sc)}
        onAdd={() => setAddBlockOpen(true)}
      />

      <AddBlock
        open={addBlockOpen}
        selectedDate={selectedDate}
        onClose={() => setAddBlockOpen(false)}
        onSuccess={(msg) => { setAddBlockOpen(false); show(msg) }}
      />
    </div>
  )
}
