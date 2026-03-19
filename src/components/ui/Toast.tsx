import type { ToastMessage } from '@hooks/useToast'
import s from './Toast.module.css'

interface ToastProps { toast: ToastMessage | null }

export function Toast({ toast }: ToastProps) {
  return (
    <div className={`${s.toast} ${toast ? s.visible : ''} ${toast ? s[toast.type] : ''}`}>
      {toast?.message}
    </div>
  )
}
