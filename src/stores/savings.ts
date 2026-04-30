import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { SavingsGoal } from '@/types'

export const useSavingsStore = defineStore('savings', () => {
  const goals = ref<SavingsGoal[]>([])

  const addGoal = (goal: SavingsGoal) => {
    goals.value.push(goal)
  }

  const updateGoal = (updated: SavingsGoal) => {
    const index = goals.value.findIndex((g) => g.id === updated.id)
    if (index !== -1) goals.value[index] = updated
  }

  const removeGoal = (id: string) => {
    goals.value = goals.value.filter((g) => g.id !== id)
  }

  const addToGoal = (id: string, amount: number) => {
    const goal = goals.value.find((g) => g.id === id)
    if (goal) goal.currentAmount += amount
  }

  const totalSaved = computed(() => goals.value.reduce((sum, g) => sum + g.currentAmount, 0))

  return { goals, addGoal, updateGoal, removeGoal, addToGoal, totalSaved }
}, {
  persist: true,
})
