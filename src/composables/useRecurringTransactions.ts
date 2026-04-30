import { useTransactionsStore } from '@/stores/transactions'
import { addDays, addWeeks, addMonths, addYears, parseISO, isBefore, startOfDay, format } from 'date-fns'
import type { Transaction, RecurrencePeriod } from '@/types'

export function useRecurringTransactions() {
  const store = useTransactionsStore()

  const getNextDate = (dateStr: string, recurrence: RecurrencePeriod): Date => {
    const d = parseISO(dateStr)
    switch (recurrence) {
      case 'weekly': return addWeeks(d, 1)
      case 'monthly': return addMonths(d, 1)
      case 'yearly': return addYears(d, 1)
      default: return d
    }
  }

  const generatePending = () => {
    const today = startOfDay(new Date())
    const recurring = store.transactions.filter((t) => t.recurrence !== 'none')
    const newTransactions: Transaction[] = []

    for (const template of recurring) {
      let nextDate = getNextDate(template.date, template.recurrence)

      while (isBefore(nextDate, addDays(today, 1))) {
        const dateStr = format(nextDate, 'yyyy-MM-dd')

        const exists = store.transactions.some(
          (t) =>
            t.category === template.category &&
            t.amount === template.amount &&
            t.date === dateStr &&
            t.type === template.type,
        )

        if (!exists) {
          newTransactions.push({
            id: crypto.randomUUID(),
            userId: template.userId,
            type: template.type,
            category: template.category,
            amount: template.amount,
            concept: template.concept,
            note: template.note,
            tags: template.tags ?? [],
            date: dateStr,
            recurrence: 'none',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          })
        }

        nextDate = getNextDate(dateStr, template.recurrence)
      }
    }

    for (const t of newTransactions) {
      store.addTransaction(t)
    }

    return newTransactions.length
  }

  return { generatePending }
}
