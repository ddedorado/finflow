import { useTransactionsStore } from '@/stores/transactions'
import { useSupabaseSync } from './useSupabaseSync'
import { useBudgetAlerts } from './useBudgetAlerts'
import { transactionSchema, type TransactionInput } from '@/schemas/transaction'
import { hapticSuccess } from '@/utils/haptic'
import type { Transaction } from '@/types'

export function useTransactions() {
  const store = useTransactionsStore()
  const { pushTransaction, deleteRemoteTransaction } = useSupabaseSync()
  const { checkBudgetAfterTransaction } = useBudgetAlerts()

  const createTransaction = async (input: TransactionInput, userId: string) => {
    const validated = transactionSchema.parse(input)

    const transaction: Transaction = {
      id: crypto.randomUUID(),
      userId,
      type: validated.type,
      category: validated.category,
      amount: validated.amount,
      concept: validated.concept,
      note: validated.note,
      tags: validated.tags,
      date: validated.date,
      recurrence: validated.recurrence,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    store.addTransaction(transaction)
    await pushTransaction(transaction)
    hapticSuccess()
    checkBudgetAfterTransaction(transaction)
    return transaction
  }

  const updateTransaction = async (id: string, input: Partial<TransactionInput>) => {
    const existing = store.transactions.find((t) => t.id === id)
    if (!existing) return null

    const updated: Transaction = {
      ...existing,
      ...input,
      updatedAt: new Date().toISOString(),
    }

    store.updateTransaction(updated)
    await pushTransaction(updated)
    return updated
  }

  const deleteTransaction = async (id: string) => {
    store.removeTransaction(id)
    await deleteRemoteTransaction(id)
  }

  return {
    transactions: store.transactions,
    createTransaction,
    updateTransaction,
    deleteTransaction,
  }
}
