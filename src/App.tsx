/* ============================================================
   DayFlow — App Root
   ============================================================ */
import { useEffect, useRef } from 'react'
import { useDayStore }               from '@store/useDayStore'
import { RouterCtx, useRouterState } from '@hooks/useRouter'
import { ToastCtx, useToastState }   from '@hooks/useToast'
import { useNotifications }          from '@hooks/useNotifications'
import { Today }        from '@screens/Today/Today'
import { BlockDetail }  from '@screens/BlockDetail/BlockDetail'
import { Settings }     from '@screens/Settings/Settings'
import { Focus }        from '@screens/Focus/Focus'
import { Onboarding }   from '@screens/Onboarding/Onboarding'
import { Toast }        from '@components/ui/Toast'
import { ErrorBoundary } from '@components/ui/ErrorBoundary'
import type { Screen }  from '@/types'
import '@styles/global.css'

// Screens that animate sliding from left (back navigations)
const BACK_SCREENS: Screen[] = ['today', 'settings', 'focus']

function AnimatedScreen({ current, prev }: { current: Screen; prev: Screen | null }) {
  const isBack = prev !== null && BACK_SCREENS.includes(current) && !BACK_SCREENS.includes(prev)

  const cls = prev === null
    ? ''
    : isBack ? 'screen-enter-back' : 'screen-enter'

  return (
    <div key={current} className={cls} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      <ScreenSwitch screen={current} />
    </div>
  )
}

function ScreenSwitch({ screen }: { screen: Screen }) {
  switch (screen) {
    case 'today':        return <Today />
    case 'block-detail': return <BlockDetail />
    case 'settings':     return <Settings />
    case 'focus':        return <Focus />
    default:             return <Today />
  }
}

function Router() {
  const router     = useRouterState('today')
  const toastState = useToastState()
  const prevScreen = useRef<Screen | null>(null)

  const prev = prevScreen.current
  useEffect(() => {
    prevScreen.current = router.screen
  }, [router.screen])

  return (
    <RouterCtx.Provider value={router}>
      <ToastCtx.Provider value={toastState}>
        <AnimatedScreen current={router.screen} prev={prev} />
        <Toast toast={toastState.toast} />
      </ToastCtx.Provider>
    </RouterCtx.Provider>
  )
}

function AppInner() {
  const { theme, onboardingDone } = useDayStore()
  useNotifications()

  useEffect(() => {
    document.documentElement.dataset.theme = theme === 'light' ? 'light' : ''
    const meta = document.getElementById('themeColorMeta') as HTMLMetaElement | null
    if (meta) meta.content = theme === 'dark' ? '#0D0D0B' : '#F5F2ED'
  }, [theme])

  // Gate: show onboarding on first install
  if (!onboardingDone) {
    return (
      <div className="phone-shell">
        <Onboarding />
      </div>
    )
  }

  return (
    <div className="phone-shell">
      <Router />
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppInner />
    </ErrorBoundary>
  )
}
