/* ============================================================
   DayFlow — ErrorBoundary
   Catches any unhandled React errors and shows a recovery UI
   instead of a blank white screen.
   ============================================================ */
import { Component, type ReactNode } from 'react'

interface Props  { children: ReactNode }
interface State  { hasError: boolean; message: string }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message ?? 'Unknown error' }
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' })
  }

  handleClearData = () => {
    try {
      localStorage.removeItem('dayflow-store')
    } catch { /* silent */ }
    window.location.reload()
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div style={{
        height: '100dvh',
        background: '#0D0D0B',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 24px',
        textAlign: 'center',
        fontFamily: 'system-ui, sans-serif',
        color: '#F0EDE6',
        gap: '12px',
      }}>
        <div style={{ fontSize: 48 }}>⚠️</div>
        <div style={{ fontSize: 22, fontWeight: 700 }}>Something went wrong</div>
        <div style={{ fontSize: 13, color: '#8A8880', maxWidth: 280, lineHeight: 1.6 }}>
          DayFlow hit an unexpected error. Your data is safe.
        </div>
        <div style={{
          fontSize: 11, color: '#5A5A55',
          background: '#161614', border: '1px solid #2A2A26',
          borderRadius: 8, padding: '8px 14px', maxWidth: 300,
          wordBreak: 'break-word', lineHeight: 1.5,
        }}>
          {this.state.message}
        </div>
        <button
          onClick={this.handleReset}
          style={{
            marginTop: 8,
            padding: '13px 28px',
            background: '#F5A623',
            border: 'none',
            borderRadius: 12,
            fontSize: 14,
            fontWeight: 700,
            color: '#0D0D0B',
            cursor: 'pointer',
            width: '100%',
            maxWidth: 280,
          }}
        >
          Try Again
        </button>
        <button
          onClick={this.handleClearData}
          style={{
            padding: '11px 28px',
            background: 'transparent',
            border: '1px solid #2A2A26',
            borderRadius: 12,
            fontSize: 13,
            fontWeight: 600,
            color: '#8A8880',
            cursor: 'pointer',
            width: '100%',
            maxWidth: 280,
          }}
        >
          Reset App Data
        </button>
      </div>
    )
  }
}
