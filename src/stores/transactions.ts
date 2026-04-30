import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Transaction } from '@/types'

export const useTransactionsStore = defineStore('transactions', () => {
  const transactions = ref<Transaction[]>([])

  const setTransactions = (data: Transaction[]) => {
    transactions.value = data
  }

  const addTransaction = (transaction: Transaction) => {
    transactions.value.unshift(transaction)
  }

  const updateTransaction = (updated: Transaction) => {
    const index = transactions.value.findIndex((t) => t.id === updated.id)
    if (index !== -1) {
      transactions.value[index] = updated
    }
  }

  const removeTransaction = (id: string) => {
    transactions.value = transactions.value.filter((t) => t.id !== id)
  }

  return {
    transactions,
    setTransactions,
    addTransaction,
    updateTransaction,
    removeTransaction,
  }
}, {
  persist: true,
})
