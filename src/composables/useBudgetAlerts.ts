import { useTransactionsStore } from '@/stores/transactions'
import { useBudgetsStore } from '@/stores/budgets'
import { useToast } from './useToast'
import { isDateInPeriod } from '@/utils/dates'
import type { Transaction } from '@/types'

const BUDGET_ALERT_THRESHOLD = 0.8

export function useBudgetAlerts() {
  const transactionsStore = useTransactionsStore()
  const budgetsStore = useBudgetsStore()
  const { show } = useToast()

  const checkBudgetAfterTransaction = (transaction: Transaction) => {
    if (transaction.type !== 'expense') return

    const matchingBudgets = budgetsStore.budgets.filter(
      (b) => b.isActive && b.category === transaction.category,
    )

    for (const budget of matchingBudgets) {
      const periodMap = { weekly: 'week', monthly: 'month', yearly: 'year' } as const
      const viewPeriod = periodMap[budget.period]

      const spent = transactionsStore.transactions
        .filter(
          (t) =>
            t.type === 'expense' &&
            t.category === budget.category &&
            isDateInPeriod(t.date, new Date(), viewPeriod),
        )
        .reduce((sum, t) => sum + t.amount, 0)

      const percentage = spent / budget.limitAmount

      if (percentage >= 1) {
        show(`¡Presupuesto de "${budget.category}" agotado!`, 'error')
      } else if (percentage >= BUDGET_ALERT_THRESHOLD) {
        show(`Llevas el ${Math.round(percentage * 100)}% de "${budget.category}"`, 'warning')
      }
    }
  }

  return { checkBudgetAfterTransaction }
}
