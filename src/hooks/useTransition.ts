/* ============================================================
   DayFlow — useTransition
   Drives screen slide animations. Each screen push slides
   in from the right; pop slides back from the left.
   ============================================================ */
import { useState, useEffect, useRef } from 'react'
import type { Screen } from '@/types'

export type TransitionState = 'entering' | 'entered' | 'exiting'

export function useScreenTransition(screen: Screen) {
  const [state,    setState]    = useState<TransitionState>('entering')
  const prevScreen = useRef<Screen>(screen)

  useEffect(() => {
    if (screen === prevScreen.current) return
    prevScreen.current = screen

    setState('entering')
    const t = requestAnimationFrame(() => {
      requestAnimationFrame(() => setState('entered'))
    })
    return () => cancelAnimationFrame(t)
  }, [screen])

  useEffect(() => {
    const t = setTimeout(() => setState('entered'), 320)
    return () => clearTimeout(t)
  }, [])

  return state
}
