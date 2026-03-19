/* ============================================================
   DayFlow — Built-in Category Registry
   ARCH owns this. UI reads from store.getAllCategories() only.
   ============================================================ */
import type { CategoryMeta, BuiltInCategoryId } from '@/types'

export const BUILT_IN_CATEGORIES: Record<BuiltInCategoryId, CategoryMeta> = {
  lang: {
    id: 'lang',
    name: 'Language',
    icon: '🗣',
    color: 'var(--c-lang)',
    bgColor: 'var(--c-lang-bg)',
  },
  work: {
    id: 'work',
    name: 'Work',
    icon: '💻',
    color: 'var(--c-work)',
    bgColor: 'var(--c-work-bg)',
  },
  body: {
    id: 'body',
    name: 'Body',
    icon: '🏋️',
    color: 'var(--c-body)',
    bgColor: 'var(--c-body-bg)',
  },
  rest: {
    id: 'rest',
    name: 'Rest',
    icon: '🧘',
    color: 'var(--c-rest)',
    bgColor: 'var(--c-rest-bg)',
  },
  meal: {
    id: 'meal',
    name: 'Meal',
    icon: '🍽',
    color: 'var(--c-meal)',
    bgColor: 'var(--c-meal-bg)',
  },
}

export const BUILT_IN_IDS = Object.keys(BUILT_IN_CATEGORIES) as BuiltInCategoryId[]
