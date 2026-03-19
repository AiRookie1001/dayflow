import { useEffect, useState } from 'react'

type Theme = 'dark' | 'light'

const STORAGE_KEY = 'dayflow-theme'

function getInitialTheme(): Theme {
  // 1. Persisted preference
  const stored = localStorage.getItem(STORAGE_KEY) as Theme | null
  if (stored === 'dark' || stored === 'light') return stored

  // 2. OS preference
  if (window.matchMedia('(prefers-color-scheme: light)').matches) return 'light'

  return 'dark'
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)

  useEffect(() => {
    // Apply to <html> so all CSS vars update
    document.documentElement.dataset.theme = theme === 'light' ? 'light' : ''

    // Update PWA theme-color meta
    const meta = document.getElementById('themeColorMeta') as HTMLMetaElement | null
    if (meta) meta.content = theme === 'dark' ? '#0D0D0B' : '#F5F2ED'

    // Persist
    localStorage.setItem(STORAGE_KEY, theme)
  }, [theme])

  const toggleTheme = () => setTheme(t => (t === 'dark' ? 'light' : 'dark'))

  return { theme, toggleTheme, isDark: theme === 'dark' }
}
