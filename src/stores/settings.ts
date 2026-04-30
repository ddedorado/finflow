import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { usePreferredDark } from '@vueuse/core'
import { DEFAULT_CATEGORIES } from '@/utils/constants'
import type { UserSettings, CategoryConfig } from '@/types'

export const useSettingsStore = defineStore('settings', () => {
  const prefersDark = usePreferredDark()

  const currency = ref('EUR')
  const locale = ref('es-ES')
  const darkMode = ref(true)
  const categories = ref<CategoryConfig[]>(DEFAULT_CATEGORIES)

  const isDark = computed(() => darkMode.value ?? prefersDark.value)

  const updateSettings = (settings: Partial<UserSettings>) => {
    if (settings.currency !== undefined) currency.value = settings.currency
    if (settings.locale !== undefined) locale.value = settings.locale
    if (settings.darkMode !== undefined) darkMode.value = settings.darkMode
    if (settings.categories !== undefined) categories.value = settings.categories
  }

  const addCategory = (category: CategoryConfig) => {
    categories.value.push(category)
  }

  const removeCategory = (id: string) => {
    categories.value = categories.value.filter((c) => c.id !== id)
  }

  return {
    currency,
    locale,
    darkMode,
    isDark,
    categories,
    updateSettings,
    addCategory,
    removeCategory,
  }
}, {
  persist: true,
})
