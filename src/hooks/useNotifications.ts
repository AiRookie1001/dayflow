/* ============================================================
   DayFlow — useNotifications
   Handles Web Push for block reminders.
   iOS PWA: requires iOS 16.4+ and app opened from Home Screen.
   ============================================================ */
import { useEffect, useRef } from 'react'
import { useDayStore } from '@store/useDayStore'
import { todayKey } from '@utils/dateUtils'
import { timeToMinutes, isBlockComplete } from '@utils/blockUtils'

const TICK_MS       = 60_000
const REMIND_BEFORE = 5
const MISSED_AFTER  = 5

/** True if running as installed PWA (standalone mode) */
export function isStandalone(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    ('standalone' in window.navigator && (window.navigator as { standalone?: boolean }).standalone === true)
  )
}

/** Detect iOS */
export function isIOS(): boolean {
  return /iphone|ipad|ipod/i.test(navigator.userAgent)
}

function canNotify() {
  return 'Notification' in window && Notification.permission === 'granted'
}

function notify(title: string, body: string, tag: string) {
  if (!canNotify()) return
  try {
    new Notification(title, {
      body,
      tag,
      icon:  '/icons/icon-192.svg',
      badge: '/icons/icon-192.svg',
    })
  } catch {
    // Silent fail — can happen when tab is hidden on some browsers
  }
}

/**
 * Request notification permission.
 * Returns: 'granted' | 'denied' | 'needs-pwa' | 'unsupported'
 */
export async function requestNotificationPermission(): Promise<'granted' | 'denied' | 'needs-pwa' | 'unsupported'> {
  if (!('Notification' in window)) return 'unsupported'

  // iOS requires standalone mode (installed PWA from home screen)
  if (isIOS() && !isStandalone()) return 'needs-pwa'

  if (Notification.permission === 'granted') return 'granted'

  // On iOS standalone, 'denied' is the initial state before asking — so we try anyway
  try {
    const result = await Notification.requestPermission()
    return result === 'granted' ? 'granted' : 'denied'
  } catch {
    return 'denied'
  }
}

/** Get current permission status, accounting for iOS quirks */
export function getNotificationStatus(): 'granted' | 'denied' | 'default' | 'needs-pwa' | 'unsupported' {
  if (!('Notification' in window)) return 'unsupported'
  if (isIOS() && !isStandalone())  return 'needs-pwa'
  return Notification.permission as 'granted' | 'denied' | 'default'
}

export function useNotifications() {
  const { blocks } = useDayStore()
  const notifiedRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    if (!canNotify()) return

    function tick() {
      const today       = todayKey()
      const now         = new Date()
      const nowMin      = now.getHours() * 60 + now.getMinutes()
      const todayBlocks = blocks.filter((b) => b.date === today)

      for (const block of todayBlocks) {
        const startMin = timeToMinutes(block.startTime)
        const endMin   = timeToMinutes(block.endTime)
        const complete = isBlockComplete(block)

        // 5 min before start
        const upcomingKey = `upcoming-${block.id}-${block.startTime}`
        const minsUntil   = startMin - nowMin
        if (minsUntil > 0 && minsUntil <= REMIND_BEFORE && !notifiedRef.current.has(upcomingKey)) {
          notifiedRef.current.add(upcomingKey)
          notify(`${block.icon} Starting soon`, `${block.title} starts in ${minsUntil} min`, upcomingKey)
        }

        // 5 min after end if still incomplete
        const missedKey = `missed-${block.id}-${block.endTime}`
        const minsAfter = nowMin - endMin
        if (minsAfter >= MISSED_AFTER && minsAfter < MISSED_AFTER + 5 && !complete && !notifiedRef.current.has(missedKey)) {
          notifiedRef.current.add(missedKey)
          notify(`${block.icon} Block missed`, `${block.title} ended without being completed`, missedKey)
        }
      }
    }

    tick()
    const id = setInterval(tick, TICK_MS)
    return () => clearInterval(id)
  }, [blocks])

  return { canNotify: canNotify() }
}
