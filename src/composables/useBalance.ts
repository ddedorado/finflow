import { computed } from 'vue'
import { useTransactionsStore } from '@/stores/transactions'
import { isDateInPeriod } from '@/utils/dates'
import type { ViewPeriod, BalanceSummary } from '@/types'

export function useBalance() {
  const store = useTransactionsStore()

  const getBalanceForPeriod = (date: Date, period: ViewPeriod): BalanceSummary => {
    const filtered = store.transactions.filter((t) =>
      isDateInPeriod(t.date, date, period),
    )

    const totalIncome = filtered
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0)

    const totalExpenses = filtered
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0)

    const byCategory: Record<string, number> = {}
    filtered
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        byCategory[t.category] = (byCategory[t.category] ?? 0) + t.amount
      })

    return {
      totalIncome,
      totalExpenses,
      balance: totalIncome - totalExpenses,
      byCategory,
    }
  }

  const currentMonthBalance = computed(() =>
    getBalanceForPeriod(new Date(), 'month'),
  )

  return {
    getBalanceForPeriod,
    currentMonthBalance,
  }
}
