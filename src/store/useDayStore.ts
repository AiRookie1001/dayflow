/* ============================================================
   DayFlow — Global Store
   DANA owns this. Single source of truth for all app state.
   Persists to localStorage via Zustand middleware.
   ============================================================ */
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { v4 as uuid } from 'uuid'
import type {
  DayFlowState,
  TimeBlock,
  Subtask,
  ResourceLink,
  CustomCategory,
  CategoryMeta,
  CategoryId,
  DaySummary,
} from '@/types'
import { BUILT_IN_CATEGORIES } from '@/types/categories'
import { computeDaySummary, sortBlocksByTime } from '@/utils/blockUtils'

// ── Storage version — bump when shape changes ──
const STORE_VERSION = 1

// ── Store ────────────────────────────────────────────────────
const TODAY = new Date().toISOString().slice(0, 10)

export const useDayStore = create<DayFlowState>()(
  persist(
    (set, get) => ({
      // ── Initial state ──────────────────────────────────────
      blocks:           [],
      customCategories: [],
      selectedDate:     TODAY,
      theme:            'dark',
      userName:         'User',
      onboardingDone:   false,
      activeBlockId:    null,

      // ── Block actions ──────────────────────────────────────

      addBlock: (blockData) => {
        const id = uuid()
        const now = new Date().toISOString()
        const newBlock: TimeBlock = {
          ...blockData,
          id,
          subtasks:  [],
          expanded:  false,
          done:      false,
          createdAt: now,
          updatedAt: now,
        }
        set((s) => ({ blocks: [...s.blocks, newBlock] }))
        return id
      },

      updateBlock: (id, patch) => {
        set((s) => ({
          blocks: s.blocks.map((b) =>
            b.id === id
              ? { ...b, ...patch, updatedAt: new Date().toISOString() }
              : b,
          ),
        }))
      },

      deleteBlock: (id) => {
        set((s) => ({ blocks: s.blocks.filter((b) => b.id !== id) }))
      },

      toggleBlockExpanded: (id) => {
        set((s) => ({
          blocks: s.blocks.map((b) =>
            b.id === id ? { ...b, expanded: !b.expanded } : b,
          ),
        }))
      },

      toggleBlockDone: (id) => {
        set((s) => ({
          blocks: s.blocks.map((b) =>
            b.id === id ? { ...b, done: !b.done, updatedAt: new Date().toISOString() } : b,
          ),
        }))
      },

      duplicateBlock: (id, targetDate) => {
        const source = get().blocks.find((b) => b.id === id)
        if (!source) return ''
        const newId  = uuid()
        const now    = new Date().toISOString()
        const newBlock: TimeBlock = {
          ...source,
          id:        newId,
          date:      targetDate ?? source.date,
          done:      false,
          expanded:  false,
          createdAt: now,
          updatedAt: now,
          // Duplicate subtasks with fresh ids, reset done state
          subtasks: source.subtasks.map((st) => ({
            ...st,
            id:   uuid(),
            done: false,
          })),
        }
        set((s) => ({ blocks: [...s.blocks, newBlock] }))
        return newId
      },

      // ── Subtask actions ────────────────────────────────────

      addSubtask: (blockId, subtaskData) => {
        const id = uuid()
        const newSubtask: Subtask = {
          ...subtaskData,
          id,
          done:      false,
          links:     [],
          createdAt: new Date().toISOString(),
        }
        set((s) => ({
          blocks: s.blocks.map((b) =>
            b.id === blockId
              ? {
                  ...b,
                  subtasks:  [...b.subtasks, newSubtask],
                  updatedAt: new Date().toISOString(),
                }
              : b,
          ),
        }))
        return id
      },

      updateSubtask: (blockId, subtaskId, patch) => {
        set((s) => ({
          blocks: s.blocks.map((b) =>
            b.id === blockId
              ? {
                  ...b,
                  updatedAt: new Date().toISOString(),
                  subtasks: b.subtasks.map((st) =>
                    st.id === subtaskId ? { ...st, ...patch } : st,
                  ),
                }
              : b,
          ),
        }))
      },

      deleteSubtask: (blockId, subtaskId) => {
        set((s) => ({
          blocks: s.blocks.map((b) =>
            b.id === blockId
              ? {
                  ...b,
                  updatedAt: new Date().toISOString(),
                  subtasks: b.subtasks.filter((st) => st.id !== subtaskId),
                }
              : b,
          ),
        }))
      },

      toggleSubtaskDone: (blockId, subtaskId) => {
        set((s) => ({
          blocks: s.blocks.map((b) =>
            b.id === blockId
              ? {
                  ...b,
                  updatedAt: new Date().toISOString(),
                  subtasks: b.subtasks.map((st) =>
                    st.id === subtaskId ? { ...st, done: !st.done } : st,
                  ),
                }
              : b,
          ),
        }))
      },

      // ── Link actions ───────────────────────────────────────

      addLink: (blockId, subtaskId, linkData) => {
        const newLink: ResourceLink = { ...linkData, id: uuid() }
        set((s) => ({
          blocks: s.blocks.map((b) =>
            b.id === blockId
              ? {
                  ...b,
                  updatedAt: new Date().toISOString(),
                  subtasks: b.subtasks.map((st) =>
                    st.id === subtaskId
                      ? { ...st, links: [...st.links, newLink] }
                      : st,
                  ),
                }
              : b,
          ),
        }))
      },

      deleteLink: (blockId, subtaskId, linkId) => {
        set((s) => ({
          blocks: s.blocks.map((b) =>
            b.id === blockId
              ? {
                  ...b,
                  updatedAt: new Date().toISOString(),
                  subtasks: b.subtasks.map((st) =>
                    st.id === subtaskId
                      ? { ...st, links: st.links.filter((l) => l.id !== linkId) }
                      : st,
                  ),
                }
              : b,
          ),
        }))
      },

      // ── Category actions ───────────────────────────────────

      addCustomCategory: (catData) => {
        const id = uuid()
        const newCat: CustomCategory = {
          ...catData,
          id,
          createdAt: new Date().toISOString(),
        }
        set((s) => ({ customCategories: [...s.customCategories, newCat] }))
        return id
      },

      updateCustomCategory: (id, patch) => {
        set((s) => ({
          customCategories: s.customCategories.map((c) =>
            c.id === id ? { ...c, ...patch } : c,
          ),
        }))
      },

      deleteCustomCategory: (id) => {
        set((s) => ({
          customCategories: s.customCategories.filter((c) => c.id !== id),
        }))
      },

      // ── UI actions ─────────────────────────────────────────

      setSelectedDate: (date) => set({ selectedDate: date }),

      setTheme: (theme) => {
        document.documentElement.dataset.theme = theme === 'light' ? 'light' : ''
        set({ theme })
      },

      setUserName: (name) => set({ userName: name.trim() || 'User' }),

      completeOnboarding: (name) => {
        set({ userName: name.trim() || 'User', onboardingDone: true })
      },

      setActiveBlock: (id) => set({ activeBlockId: id }),

      // ── Derived selectors ──────────────────────────────────

      getBlocksForDate: (date) => {
        return sortBlocksByTime(get().blocks.filter((b) => b.date === date))
      },

      getDaySummary: (date): DaySummary => {
        return computeDaySummary(get().blocks, date)
      },

      getCategory: (id: CategoryId): CategoryMeta => {
        if (id in BUILT_IN_CATEGORIES) {
          return BUILT_IN_CATEGORIES[id as keyof typeof BUILT_IN_CATEGORIES]
        }
        const custom = get().customCategories.find((c) => c.id === id)
        if (custom) {
          return {
            id: custom.id,
            name: custom.name,
            icon: custom.icon,
            color: custom.color,
            bgColor: custom.bgColor,
          }
        }
        // Fallback — unknown category
        return {
          id,
          name: 'Other',
          icon: '📌',
          color: 'var(--subtext)',
          bgColor: 'var(--surface)',
        }
      },

      getAllCategories: (): CategoryMeta[] => {
        const builtIns = Object.values(BUILT_IN_CATEGORIES)
        const customs  = get().customCategories.map((c) => ({
          id:      c.id,
          name:    c.name,
          icon:    c.icon,
          color:   c.color,
          bgColor: c.bgColor,
        }))
        return [...builtIns, ...customs]
      },
    }),

    // ── Persistence config ─────────────────────────────────
    {
      name:    'dayflow-store',
      version: STORE_VERSION,
      storage: createJSONStorage(() => localStorage),

      // Only persist data — not derived/UI action functions
      partialize: (state) => ({
        blocks:           state.blocks,
        customCategories: state.customCategories,
        selectedDate:     state.selectedDate,
        theme:            state.theme,
        userName:         state.userName,
        onboardingDone:   state.onboardingDone,
      }),

      // Migration: bump STORE_VERSION and add cases when schema changes
      migrate: (persistedState, version) => {
        if (version === 0) {
          // v0 → v1: no-op, first migration placeholder
          return persistedState
        }
        return persistedState
      },
    },
  ),
)

// ── Typed selector hooks (convenience) ────────────────────
// Usage: const blocks = useBlocksForDate(date)
export const useBlocksForDate = (date: string) =>
  useDayStore((s) => s.getBlocksForDate(date))

export const useDaySummary = (date: string) =>
  useDayStore((s) => s.getDaySummary(date))

export const useCategory = (id: CategoryId) =>
  useDayStore((s) => s.getCategory(id))

export const useAllCategories = () =>
  useDayStore((s) => s.getAllCategories())

export const useThemeStore = () =>
  useDayStore((s) => ({ theme: s.theme, setTheme: s.setTheme }))