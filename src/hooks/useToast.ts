/* ============================================================
   DayFlow — useToast
   ============================================================ */
import { useState, useCallback, useRef, createContext, useContext } from 'react'

export type ToastType = 'success' | 'error' | 'info'

export interface ToastMessage {
  id:      string
  message: string
  type:    ToastType
}

export interface ToastContext {
  toast:   ToastMessage | null
  show:    (message: string, type?: ToastType) => void
  dismiss: () => void
}

export const ToastCtx = createContext<ToastContext | null>(null)

export function useToast(): ToastContext {
  const ctx = useContext(ToastCtx)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}

export function useToastState(): ToastContext {
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>()

  const show = useCallback((message: string, type: ToastType = 'success') => {
    clearTimeout(timer.current)
    setToast({ id: String(Date.now()), message, type })
    timer.current = setTimeout(() => setToast(null), 2600)
  }, [])

  const dismiss = useCallback(() => {
    clearTimeout(timer.current)
    setToast(null)
  }, [])

  return { toast, show, dismiss }
}
