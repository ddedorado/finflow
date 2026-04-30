import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Budget } from '@/types'

export const useBudgetsStore = defineStore('budgets', () => {
  const budgets = ref<Budget[]>([])

  const setBudgets = (data: Budget[]) => {
    budgets.value = data
  }

  const addBudget = (budget: Budget) => {
    budgets.value.push(budget)
  }

  const updateBudget = (updated: Budget) => {
    const index = budgets.value.findIndex((b) => b.id === updated.id)
    if (index !== -1) {
      budgets.value[index] = updated
    }
  }

  const removeBudget = (id: string) => {
    budgets.value = budgets.value.filter((b) => b.id !== id)
  }

  return {
    budgets,
    setBudgets,
    addBudget,
    updateBudget,
    removeBudget,
  }
}, {
  persist: true,
})
