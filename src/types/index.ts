/* ============================================================
   DayFlow — Master Type Definitions
   ARCH owns this file. No agent writes types anywhere else.
   All domain objects, enums, and store shapes live here.
   ============================================================ */

// ─────────────────────────────────────────
// CATEGORY
// ─────────────────────────────────────────

/** Built-in category keys — cannot be deleted, only hidden */
export type BuiltInCategoryId =
  | 'lang'
  | 'work'
  | 'body'
  | 'rest'
  | 'meal'

/** A custom category created by the user */
export interface CustomCategory {
  id: string              // uuid
  name: string
  icon: string            // emoji
  color: string           // hex e.g. "#F472B6"
  bgColor: string         // hex e.g. "#250F1A" (dark) / "#FDF2F8" (light)
  createdAt: string       // ISO timestamp
}

/** Union of all valid category ids */
export type CategoryId = BuiltInCategoryId | string   // string = custom uuid

/** What the UI needs to render a category pill */
export interface CategoryMeta {
  id: CategoryId
  name: string
  icon: string
  color: string           // CSS var or hex  e.g. "var(--c-lang)"
  bgColor: string
}

// ─────────────────────────────────────────
// RESOURCE LINK
// ─────────────────────────────────────────

export interface ResourceLink {
  id: string              // uuid
  label: string           // display name e.g. "News in Slow French"
  url: string             // full URL
}

// ─────────────────────────────────────────
// SUBTASK
// ─────────────────────────────────────────

export interface Subtask {
  id: string              // uuid
  name: string
  startTime: string | null  // "HH:mm" or null
  endTime: string | null    // "HH:mm" or null
  done: boolean
  links: ResourceLink[]
  createdAt: string
}

// ─────────────────────────────────────────
// TIME BLOCK
// ─────────────────────────────────────────

export interface TimeBlock {
  id: string              // uuid
  title: string
  icon: string            // emoji e.g. "🇫🇷"
  categoryId: CategoryId
  date: string            // "YYYY-MM-DD"
  startTime: string       // "HH:mm"
  endTime: string         // "HH:mm"
  subtasks: Subtask[]
  expanded: boolean       // UI state — is the card expanded?
  done: boolean           // UI state — manually marked complete (used when no subtasks)
  createdAt: string
  updatedAt: string
}

// ─────────────────────────────────────────
// DAY SUMMARY  (derived — not stored)
// ─────────────────────────────────────────

export interface DaySummary {
  date: string
  totalBlocks: number
  doneBlocks: number
  progressPct: number     // 0–100
  hasBlocks: boolean
}

// ─────────────────────────────────────────
// STORE SHAPE
// ─────────────────────────────────────────

export interface DayFlowState {
  // ── Data ──
  blocks: TimeBlock[]
  customCategories: CustomCategory[]

  // ── UI State ──
  selectedDate: string    // "YYYY-MM-DD"
  theme: 'dark' | 'light'
  userName: string        // display name, default "User"
  onboardingDone: boolean // false on first install, true after onboarding
  activeBlockId: string | null   // block open in detail view

  // ── Block actions ──
  addBlock: (block: Omit<TimeBlock, 'id' | 'createdAt' | 'updatedAt' | 'subtasks' | 'expanded'>) => string
  updateBlock: (id: string, patch: Partial<Omit<TimeBlock, 'id' | 'createdAt'>>) => void
  deleteBlock: (id: string) => void
  toggleBlockExpanded: (id: string) => void
  toggleBlockDone: (id: string) => void
  duplicateBlock: (id: string, targetDate?: string) => string

  // ── Subtask actions ──
  addSubtask: (blockId: string, subtask: Omit<Subtask, 'id' | 'createdAt' | 'done' | 'links'>) => string
  updateSubtask: (blockId: string, subtaskId: string, patch: Partial<Omit<Subtask, 'id' | 'createdAt'>>) => void
  deleteSubtask: (blockId: string, subtaskId: string) => void
  toggleSubtaskDone: (blockId: string, subtaskId: string) => void

  // ── Link actions ──
  addLink: (blockId: string, subtaskId: string, link: Omit<ResourceLink, 'id'>) => void
  deleteLink: (blockId: string, subtaskId: string, linkId: string) => void

  // ── Category actions ──
  addCustomCategory: (cat: Omit<CustomCategory, 'id' | 'createdAt'>) => string
  updateCustomCategory: (id: string, patch: Partial<Omit<CustomCategory, 'id' | 'createdAt'>>) => void
  deleteCustomCategory: (id: string) => void

  // ── UI actions ──
  setSelectedDate: (date: string) => void
  setTheme: (theme: 'dark' | 'light') => void
  setUserName: (name: string) => void
  completeOnboarding: (name: string) => void
  setActiveBlock: (id: string | null) => void

  // ── Derived selectors (called as functions) ──
  getBlocksForDate: (date: string) => TimeBlock[]
  getDaySummary: (date: string) => DaySummary
  getCategory: (id: CategoryId) => CategoryMeta
  getAllCategories: () => CategoryMeta[]
}

// ─────────────────────────────────────────
// FORM TYPES  (used by sheets / modals)
// ─────────────────────────────────────────

export interface AddBlockForm {
  title: string
  icon: string
  categoryId: CategoryId
  date: string
  startTime: string
  endTime: string
}

export interface AddSubtaskForm {
  name: string
  startTime: string
  endTime: string
  linkUrl: string
  linkLabel: string
}

export interface AddCategoryForm {
  name: string
  icon: string
  color: string
  bgColor: string
}

// ─────────────────────────────────────────
// NAVIGATION  (used by router / App)
// ─────────────────────────────────────────

export type Screen =
  | 'today'
  | 'block-detail'
  | 'add-block'
  | 'new-category'
  | 'add-subtask'
  | 'add-link'
  | 'settings'
  | 'empty'
  | 'focus'
  | 'onboarding'
