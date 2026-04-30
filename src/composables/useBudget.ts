import { useBudgetsStore } from '@/stores/budgets'
import { useSupabaseSync } from './useSupabaseSync'
import { budgetSchema, type BudgetInput } from '@/schemas/budget'
import type { Budget } from '@/types'

export function useBudget() {
  const store = useBudgetsStore()
  const { pushBudget, deleteRemoteBudget } = useSupabaseSync()

  const createBudget = async (input: BudgetInput, userId: string) => {
    const validated = budgetSchema.parse(input)

    const budget: Budget = {
      id: crypto.randomUUID(),
      userId,
      category: validated.category,
      concept: validated.concept,
      period: validated.period,
      limitAmount: validated.limitAmount,
      isActive: validated.isActive,
      createdAt: new Date().toISOString(),
    }

    store.addBudget(budget)
    await pushBudget(budget)
    return budget
  }

  const updateBudget = async (id: string, input: Partial<BudgetInput>) => {
    const existing = store.budgets.find((b) => b.id === id)
    if (!existing) return null

    const updated: Budget = { ...existing, ...input }
    store.updateBudget(updated)
    await pushBudget(updated)
    return updated
  }

  const deleteBudget = async (id: string) => {
    store.removeBudget(id)
    await deleteRemoteBudget(id)
  }

  const toggleBudget = async (id: string) => {
    const existing = store.budgets.find((b) => b.id === id)
    if (!existing) return
    await updateBudget(id, { isActive: !existing.isActive })
  }

  return {
    budgets: store.budgets,
    createBudget,
    updateBudget,
    deleteBudget,
    toggleBudget,
  }
}
