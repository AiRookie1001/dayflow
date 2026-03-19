import { useState } from 'react'
import { useDayStore } from '@store/useDayStore'
import { useRouter } from '@hooks/useRouter'
import { useToast } from '@hooks/useToast'
import { BottomNav } from '@components/ui/BottomNav'
import { Sheet } from '@components/ui/Sheet'
import { AddBlock } from '@screens/AddBlock/AddBlock'
import { RequestFeature } from './RequestFeature'
import { requestNotificationPermission, getNotificationStatus, isIOS } from '@hooks/useNotifications'
import s from './Settings.module.css'

const SWATCHES = [
  { color: '#F472B6', bg: '#250F1A' }, { color: '#FB923C', bg: '#2A1810' },
  { color: '#FBBF24', bg: '#241D04' }, { color: '#34D399', bg: '#0E2212' },
  { color: '#60A5FA', bg: '#0E1E2E' }, { color: '#A78BFA', bg: '#1A0E28' },
  { color: '#F87171', bg: '#2A0F0F' }, { color: '#2DD4BF', bg: '#0A2020' },
  { color: '#94A3B8', bg: '#1A1E26' },
]
const ICONS = ['🎨','📖','🎵','🌱','🏃','💡','🎯','🤝','🧘','💰','🔬','✈️','🎮','🍳','🌍']

export function Settings() {
  const { push, screen } = useRouter()
  const { show }         = useToast()
  const { theme, setTheme, getAllCategories, customCategories, addCustomCategory, deleteCustomCategory, userName, setUserName } = useDayStore()
  const allCats = getAllCategories()

  const [newCatOpen,setNewCatOpen] = useState(false)
  const [addOpen,   setAddOpen]    = useState(false)
  const [reqOpen,   setReqOpen]    = useState(false)
  const [nameOpen,  setNameOpen]   = useState(false)
  const [nameEdit,  setNameEdit]   = useState('')
  const [notifPerm, setNotifPerm]  = useState(() => getNotificationStatus())
  const { selectedDate } = useDayStore()

  async function handleEnableNotifications() {
    const result = await requestNotificationPermission()
    if (result === 'granted') {
      setNotifPerm('granted')
      show('Notifications enabled ✓')
    } else if (result === 'needs-pwa') {
      setNotifPerm('needs-pwa')
    } else if (result === 'denied') {
      setNotifPerm('denied')
      show('Notifications blocked — see instructions below', 'info')
    }
  }
  const [catName,   setCatName]    = useState('')
  const [catIcon,   setCatIcon]    = useState('🎨')
  const [catColor,  setCatColor]   = useState('#F472B6')
  const [catBg,     setCatBg]      = useState('#250F1A')
  const [catError,  setCatError]   = useState('')

  function handleAddCat() {
    if (!catName.trim()) { setCatError('Please enter a category name'); return }
    addCustomCategory({ name: catName.trim(), icon: catIcon, color: catColor, bgColor: catBg })
    show(`"${catName.trim()}" category added ✓`)
    setCatName(''); setCatIcon('🎨'); setNewCatOpen(false); setCatError('')
  }

  function handleExport() {
    const state = useDayStore.getState()
    const data  = JSON.stringify({ blocks: state.blocks, categories: state.customCategories, userName: state.userName }, null, 2)
    const blob  = new Blob([data], { type: 'application/json' })
    const url   = URL.createObjectURL(blob)
    const a     = document.createElement('a')
    a.href = url; a.download = 'dayflow-backup.json'; a.click()
    URL.revokeObjectURL(url)
    show('Data exported ✓')
  }

  function handleImport() {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = (ev) => {
        try {
          const json = JSON.parse(ev.target?.result as string)
          if (!json.blocks || !Array.isArray(json.blocks)) {
            show('Invalid backup file', 'error')
            return
          }
          const { blocks: importedBlocks, categories, userName: importedName } = json
          const state = useDayStore.getState()
          // Merge blocks — skip duplicates by id
          const existingIds = new Set(state.blocks.map((b: { id: string }) => b.id))
          const newBlocks   = importedBlocks.filter((b: { id: string }) => !existingIds.has(b.id))
          useDayStore.setState({
            blocks: [...state.blocks, ...newBlocks],
            ...(categories && Array.isArray(categories) ? { customCategories: categories } : {}),
            ...(importedName ? { userName: importedName } : {}),
          })
          show(`Imported ${newBlocks.length} block${newBlocks.length !== 1 ? 's' : ''} ✓`)
        } catch {
          show('Could not read backup file', 'error')
        }
      }
      reader.readAsText(file)
    }
    input.click()
  }

  const Row = ({ icon, label, sub, right, onClick, danger }: {
    icon: string; label: string; sub?: string;
    right?: React.ReactNode; onClick?: () => void; danger?: boolean
  }) => (
    <div className={`${s.row} ${danger ? s.rowDanger : ''}`} onClick={onClick}>
      <span className={s.rowIcon}>{icon}</span>
      <div className={s.rowTxt}>
        <span className={s.rowLabel} style={danger ? { color: 'var(--red)' } : {}}>{label}</span>
        {sub && <span className={s.rowSub}>{sub}</span>}
      </div>
      {right ?? <span className={s.rowArrow}>›</span>}
    </div>
  )

  return (
    <div className={s.root}>

      {/* ── ZONE 1: Fixed header ── */}
      <div className={s.fixedHeader}>
        <h1 className={s.heading}>Settings</h1>
      </div>

      {/* ── ZONE 2: Scrollable content ── */}
      <div className={s.scroll}>
        <div className={s.profileCard}>
          <div className={s.profileAvatar}>{(userName?.[0] ?? 'U').toUpperCase()}</div>
          <div className={s.profileInfo}>
            <div className={s.profileName}>{userName}</div>
            <div className={s.profileSub}>DayFlow user</div>
          </div>
          <button className={s.profileEdit} onClick={() => { setNameEdit(userName); setNameOpen(true) }}>
            ✏️ Edit
          </button>
        </div>

        <div className={s.secLabel}>Appearance</div>
        <div className={s.section}>
          <Row icon="🌙" label="Theme" sub={theme === 'dark' ? 'Dark mode' : 'Light mode'}
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            right={
              <div className={`${s.toggle} ${theme === 'light' ? s.toggleOn : ''}`}
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
                <div className={s.toggleThumb} />
              </div>
            }
          />
        </div>

        <div className={s.secLabel}>Notifications</div>
        <div className={s.section}>
          {notifPerm === 'unsupported' ? (
            <Row icon="🔔" label="Notifications" sub="Not supported on this browser"
              right={<span className={s.rowChip}>N/A</span>} />

          ) : notifPerm === 'needs-pwa' ? (
            <div className={s.notifInstructions}>
              <div className={s.notifInstructionsTitle}>📱 One more step</div>
              <div className={s.notifInstructionsText}>
                Open DayFlow in Safari → tap <strong>Share → Add to Home Screen</strong>,
                then open it from your home screen icon and come back here to enable notifications.
              </div>
            </div>

          ) : notifPerm === 'denied' ? (
            <div className={s.notifInstructions}>
              <div className={s.notifInstructionsTitle}>🔕 Notifications blocked</div>
              {isIOS() ? (
                <div className={s.notifInstructionsText}>
                  iOS requires the app to be served over <strong>HTTPS</strong> for notifications to work.
                  Deploy DayFlow to Vercel (free), install it from there, and notifications will work.
                  Local network (192.168.x.x) does not support Web Push on iPhone.
                </div>
              ) : (
                <div className={s.notifInstructionsText}>
                  Chrome blocked notifications for this site. To reset:<br/><br/>
                  1. Click the <strong>🔒 lock icon</strong> in the address bar<br/>
                  2. Click <strong>Site settings</strong><br/>
                  3. Find <strong>Notifications</strong> → set to <strong>Ask</strong><br/>
                  4. Reload the page, then come back here and tap the toggle
                </div>
              )}
            </div>

          ) : (
            /* default or granted — show toggle. Only Row onClick, no inner onClick to prevent double-fire */
            <Row
              icon="🔔"
              label="Block Reminders"
              sub={notifPerm === 'granted'
                ? '5 min before start · alert if missed'
                : 'Tap to enable reminders'}
              onClick={notifPerm === 'default' ? handleEnableNotifications : undefined}
              right={
                <div
                  className={`${s.toggle} ${notifPerm === 'granted' ? s.toggleOn : ''}`}
                  style={notifPerm === 'default' ? { cursor: 'pointer', pointerEvents: 'none' } : {}}
                >
                  <div className={s.toggleThumb} />
                </div>
              }
            />
          )}
        </div>

        <div className={s.secLabel}>Categories</div>
        <div className={s.section}>
          {allCats.map((cat) => {
            const isCustom = customCategories.some((c) => c.id === cat.id)
            return (
              <div key={cat.id} className={s.catRow}>
                <div className={s.catDot} style={{ background: cat.color }} />
                <span className={s.catIcon}>{cat.icon}</span>
                <span className={s.catName}>{cat.name}</span>
                {isCustom && (
                  <button className={s.catDelete}
                    onClick={() => { deleteCustomCategory(cat.id); show(`"${cat.name}" removed`, 'info') }}>✕</button>
                )}
              </div>
            )
          })}
          <button className={s.addCatRow} onClick={() => setNewCatOpen(true)}>
            <div className={s.addCatCircle}>
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--amber)" strokeWidth="2.5" width="12" height="12">
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </div>
            <span className={s.addCatLabel}>New Category</span>
          </button>
        </div>

        <div className={s.secLabel}>Data</div>
        <div className={s.section}>
          <Row icon="📥" label="Export Backup" sub="Download all data as JSON" onClick={handleExport} />
          <Row icon="📤" label="Import Backup" sub="Restore from a JSON backup file" onClick={handleImport} />
        </div>

        <div className={s.secLabel}>Feedback</div>
        <div className={s.section}>
          <Row icon="💡" label="Request a Feature" sub="Tell the developer what you want" onClick={() => setReqOpen(true)} />
        </div>

        <div style={{ height: 20 }} />
      </div>

      {/* ── ZONE 3: Fixed nav ── */}
      <BottomNav active={screen} onNavigate={(sc) => push(sc)} onAdd={() => setAddOpen(true)} />

      <AddBlock open={addOpen} selectedDate={selectedDate}
        onClose={() => setAddOpen(false)}
        onSuccess={(msg) => { setAddOpen(false); show(msg) }} />

      <RequestFeature
        open={reqOpen}
        onClose={() => setReqOpen(false)}
        onSuccess={() => { setReqOpen(false); show('Request sent! Thank you 🙏') }}
      />

      {/* Name edit sheet */}
      <Sheet open={nameOpen} onClose={() => setNameOpen(false)} title="Edit Name">
        <div className={s.catSheetBody}>
          <div className={s.field}>
            <label className={s.fieldLabel}>Your Name</label>
            <input
              className={s.fieldInput}
              type="text"
              placeholder="Enter your name"
              value={nameEdit}
              maxLength={30}
              onChange={(e) => setNameEdit(e.target.value)}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setUserName(nameEdit)
                  setNameOpen(false)
                  show('Name updated ✓')
                }
              }}
            />
          </div>
          <div className={s.btnRow}>
            <button className={s.btnGhost} onClick={() => setNameOpen(false)}>Cancel</button>
            <button className={s.btnPrimary} onClick={() => {
              setUserName(nameEdit)
              setNameOpen(false)
              show('Name updated ✓')
            }}>Save</button>
          </div>
        </div>
      </Sheet>

      <Sheet open={newCatOpen} onClose={() => setNewCatOpen(false)} title="New Category">
        <div className={s.catSheetBody}>
          <div className={s.field}>
            <label className={s.fieldLabel}>Name</label>
            <input className={s.fieldInput} type="text" placeholder="e.g. Reading, Social…"
              value={catName} onChange={(e) => { setCatName(e.target.value); setCatError('') }} autoFocus />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Color</label>
            <div className={s.swatchGrid}>
              {SWATCHES.map((sw) => (
                <button key={sw.color} className={`${s.swatch} ${catColor === sw.color ? s.swatchSel : ''}`}
                  style={{ background: sw.color }} onClick={() => { setCatColor(sw.color); setCatBg(sw.bg) }} />
              ))}
            </div>
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Icon</label>
            <div className={s.iconGrid}>
              {ICONS.map((ic) => (
                <button key={ic} className={`${s.iconBtn} ${catIcon === ic ? s.iconBtnSel : ''}`}
                  onClick={() => setCatIcon(ic)}>{ic}</button>
              ))}
            </div>
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Preview</label>
            <div className={s.preview} style={{ background: catBg, borderColor: catColor, color: catColor }}>
              <span>{catIcon}</span>
              <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.6px', textTransform: 'uppercase' }}>{catName || 'Category'}</span>
            </div>
          </div>
          {catError && <p className={s.error}>{catError}</p>}
          <div className={s.btnRow}>
            <button className={s.btnGhost} onClick={() => setNewCatOpen(false)}>Cancel</button>
            <button className={s.btnPrimary} onClick={handleAddCat}>Save Category</button>
          </div>
        </div>
      </Sheet>
    </div>
  )
}
