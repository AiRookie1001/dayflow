/* ============================================================
   DayFlow — Onboarding
   4 slides: Welcome → How it works → Demo day → Name entry
   ============================================================ */
import { useState } from 'react'
import { useDayStore } from '@store/useDayStore'
import s from './Onboarding.module.css'

// ── Demo blocks shown on slide 3 ─────────────────────────────
const DEMO_BLOCKS = [
  { time: '07:00', icon: '🏋️', title: 'Morning Workout', cat: 'Body', color: '#7DCE82', dur: '30 min', done: true },
  { time: '08:00', icon: '📚', title: 'Deep Reading',    cat: 'Rest', color: '#C084FC', dur: '1 hr',   done: true },
  { time: '10:00', icon: '💻', title: 'Deep Work',       cat: 'Work', color: '#5B9BD5', dur: '2 hrs',  done: false, active: true },
  { time: '12:30', icon: '🥑', title: 'Lunch',           cat: 'Meal', color: '#FACC15', dur: '30 min', done: false },
]

// ── Slides ────────────────────────────────────────────────────
const SLIDES = [
  {
    id: 'welcome',
    emoji: '👋',
    title: 'Welcome to DayFlow',
    subtitle: 'Your day, structured.',
    body: 'Stop planning in your head. DayFlow turns your day into clear time blocks — each with tasks, resources, and progress tracking.',
  },
  {
    id: 'blocks',
    emoji: '🧱',
    title: 'Build with Time Blocks',
    subtitle: 'Every block is a focused unit of work.',
    body: 'Create blocks for anything — work, workouts, meals, study sessions. Add subtasks with time ranges and resource links inside each block.',
  },
  {
    id: 'focus',
    emoji: '🎯',
    title: 'Focus Knows What\'s Next',
    subtitle: 'Never wonder what you should be doing.',
    body: 'The Focus tab tracks your day in real time — showing your active block, what\'s coming up, what you\'ve missed, and how far through the day you are.',
  },
  {
    id: 'name',
    emoji: '✨',
    title: 'One last thing',
    subtitle: 'What should we call you?',
    body: '',
  },
]

export function Onboarding() {
  const { completeOnboarding } = useDayStore()
  const [slide, setSlide] = useState(0)
  const [name,  setName]  = useState('')
  const [error, setError] = useState('')

  const isLast = slide === SLIDES.length - 1
  const current = SLIDES[slide]

  function next() {
    if (isLast) {
      if (!name.trim()) { setError('Please enter your name to continue'); return }
      completeOnboarding(name.trim())
    } else {
      setSlide((s) => s + 1)
    }
  }

  function skip() {
    completeOnboarding('User')
  }

  return (
    <div className={s.root}>
      {/* Skip button — top right, all slides except last */}
      {!isLast && (
        <button className={s.skip} onClick={skip}>Skip</button>
      )}

      {/* Slide content */}
      <div className={s.content} key={slide}>

        {/* Slide 1, 2, 3 — illustration + text */}
        {current.id !== 'name' && (
          <>
            <div className={s.emojiWrap}>
              <div className={s.emojiRing}>{current.emoji}</div>
            </div>
            <h1 className={s.title}>{current.title}</h1>
            <p className={s.subtitle}>{current.subtitle}</p>
            <p className={s.body}>{current.body}</p>

            {/* Demo timeline on slide 3 */}
            {current.id === 'focus' && (
              <div className={s.demoTimeline}>
                {DEMO_BLOCKS.map((b) => (
                  <div
                    key={b.title}
                    className={`${s.demoBlock} ${b.done ? s.demoBlockDone : ''} ${b.active ? s.demoBlockActive : ''}`}
                    style={{ borderLeftColor: b.color }}
                  >
                    <div className={s.demoBlockLeft}>
                      <span className={s.demoTime}>{b.time}</span>
                    </div>
                    <div className={s.demoBlockBody}>
                      <div className={s.demoBlockTop}>
                        <span className={s.demoCat} style={{ color: b.color }}>● {b.cat}</span>
                        <span className={s.demoDur}>{b.dur}</span>
                      </div>
                      <div className={`${s.demoTitle} ${b.done ? s.demoTitleDone : ''}`}>
                        {b.icon} {b.title}
                      </div>
                    </div>
                    {b.done && <div className={s.demoDoneCheck}>✓</div>}
                    {b.active && <div className={s.demoNowPulse} />}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Slide 4 — name entry */}
        {current.id === 'name' && (
          <div className={s.nameSlide}>
            <div className={s.emojiWrap}>
              <div className={s.emojiRing}>{current.emoji}</div>
            </div>
            <h1 className={s.title}>{current.title}</h1>
            <p className={s.subtitle}>{current.subtitle}</p>
            <input
              className={`${s.nameInput} ${error ? s.nameInputError : ''}`}
              type="text"
              placeholder="Your name…"
              value={name}
              maxLength={30}
              autoFocus
              onChange={(e) => { setName(e.target.value); setError('') }}
              onKeyDown={(e) => e.key === 'Enter' && next()}
            />
            {error && <p className={s.error}>{error}</p>}
            <p className={s.nameHint}>You can change this anytime in Settings.</p>
          </div>
        )}
      </div>

      {/* Bottom — dots + button */}
      <div className={s.bottom}>
        {/* Dot indicators */}
        <div className={s.dots}>
          {SLIDES.map((_, i) => (
            <div key={i} className={`${s.dot} ${i === slide ? s.dotActive : ''}`} />
          ))}
        </div>

        <button className={s.nextBtn} onClick={next}>
          {isLast ? `Let's go, ${name.trim() || 'you'}! →` : 'Next →'}
        </button>
      </div>
    </div>
  )
}
