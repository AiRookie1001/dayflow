/* ============================================================
   DayFlow — useRouter
   Stack-based client router. No dependencies.
   ============================================================ */
import { useState, useCallback, createContext, useContext } from 'react'
import type { Screen } from '@/types'

export interface RouteParams {
  blockId?: string
  subtaskId?: string
}

interface RouteEntry {
  screen: Screen
  params: RouteParams
}

export interface RouterContext {
  screen:    Screen
  params:    RouteParams
  canGoBack: boolean
  push:      (screen: Screen, params?: RouteParams) => void
  pop:       () => void
  replace:   (screen: Screen, params?: RouteParams) => void
  reset:     () => void
}

export const RouterCtx = createContext<RouterContext | null>(null)

export function useRouter(): RouterContext {
  const ctx = useContext(RouterCtx)
  if (!ctx) throw new Error('useRouter must be used inside <RouterProvider>')
  return ctx
}

export function useRouterState(initial: Screen = 'today'): RouterContext {
  const [history, setHistory] = useState<RouteEntry[]>([
    { screen: initial, params: {} },
  ])

  const current = history[history.length - 1]

  const push = useCallback((screen: Screen, params: RouteParams = {}) => {
    setHistory((h) => [...h, { screen, params }])
  }, [])

  const pop = useCallback(() => {
    setHistory((h) => (h.length > 1 ? h.slice(0, -1) : h))
  }, [])

  const replace = useCallback((screen: Screen, params: RouteParams = {}) => {
    setHistory((h) => [...h.slice(0, -1), { screen, params }])
  }, [])

  const reset = useCallback(() => {
    setHistory([{ screen: 'today', params: {} }])
  }, [])

  return {
    screen:    current.screen,
    params:    current.params,
    canGoBack: history.length > 1,
    push,
    pop,
    replace,
    reset,
  }
}
