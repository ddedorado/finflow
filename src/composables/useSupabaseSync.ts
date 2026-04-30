import { watch } from 'vue'
import { supabase } from '@/services/supabase'
import { useCrypto } from './useCrypto'
import { useOnlineStatus } from './useOnlineStatus'
import { useTransactionsStore } from '@/stores/transactions'
import { useBudgetsStore } from '@/stores/budgets'
import { useSyncQueueStore } from '@/stores/syncQueue'
import type { Transaction, EncryptedTransaction, Budget, EncryptedBudget } from '@/types'

export function useSupabaseSync() {
  const { encrypt, decrypt, isKeyReady } = useCrypto()
  const { isOnline } = useOnlineStatus()
  const transactionsStore = useTransactionsStore()
  const budgetsStore = useBudgetsStore()
  const syncQueue = useSyncQueueStore()

  const encryptTransaction = (t: Transaction): Omit<EncryptedTransaction, 'created_at' | 'updated_at'> => ({
    id: t.id,
    user_id: t.userId,
    type: t.type,
    category: t.category,
    encrypted_amount: encrypt(String(t.amount)),
    encrypted_concept: encrypt(t.concept),
    encrypted_notes: encrypt(t.note),
    encrypted_tags: t.tags?.length ? encrypt(JSON.stringify(t.tags)) : '',
    date: t.date,
    recurrence: t.recurrence,
  })

  const decryptTransaction = (et: EncryptedTransaction): Transaction => ({
    id: et.id,
    userId: et.user_id,
    type: et.type,
    category: et.category,
    amount: parseFloat(decrypt(et.encrypted_amount)),
    concept: decrypt(et.encrypted_concept),
    note: decrypt(et.encrypted_notes),
    tags: et.encrypted_tags ? JSON.parse(decrypt(et.encrypted_tags)) : [],
    date: et.date,
    recurrence: et.recurrence,
    createdAt: et.created_at,
    updatedAt: et.updated_at,
  })

  const encryptBudget = (b: Budget): Omit<EncryptedBudget, 'created_at'> => ({
    id: b.id,
    user_id: b.userId,
    category: b.category,
    encrypted_concept: encrypt(b.concept),
    period: b.period,
    encrypted_limit_amount: encrypt(String(b.limitAmount)),
    is_active: b.isActive,
  })

  const decryptBudget = (eb: EncryptedBudget): Budget => ({
    id: eb.id,
    userId: eb.user_id,
    category: eb.category,
    concept: eb.encrypted_concept ? decrypt(eb.encrypted_concept) : '',
    period: eb.period,
    limitAmount: parseFloat(decrypt(eb.encrypted_limit_amount)),
    isActive: eb.is_active,
    createdAt: eb.created_at,
  })

  const pushTransaction = async (transaction: Transaction) => {
    if (!isKeyReady()) return
    if (!isOnline.value) {
      syncQueue.enqueue('upsert_transaction', { transaction })
      return
    }
    try {
      const encrypted = encryptTransaction(transaction)
      const { error } = await supabase.from('transactions').upsert(encrypted)
      if (error) throw error
    } catch {
      syncQueue.enqueue('upsert_transaction', { transaction })
    }
  }

  const deleteRemoteTransaction = async (id: string) => {
    if (!isOnline.value) {
      syncQueue.enqueue('delete_transaction', { id })
      return
    }
    try {
      const { error } = await supabase.from('transactions').delete().eq('id', id)
      if (error) throw error
    } catch {
      syncQueue.enqueue('delete_transaction', { id })
    }
  }

  const pushBudget = async (budget: Budget) => {
    if (!isKeyReady()) return
    if (!isOnline.value) {
      syncQueue.enqueue('upsert_budget', { budget })
      return
    }
    try {
      const encrypted = encryptBudget(budget)
      const { error } = await supabase.from('budgets').upsert(encrypted)
      if (error) throw error
    } catch {
      syncQueue.enqueue('upsert_budget', { budget })
    }
  }

  const deleteRemoteBudget = async (id: string) => {
    if (!isOnline.value) {
      syncQueue.enqueue('delete_budget', { id })
      return
    }
    try {
      const { error } = await supabase.from('budgets').delete().eq('id', id)
      if (error) throw error
    } catch {
      syncQueue.enqueue('delete_budget', { id })
    }
  }

  const loadFromCloud = async () => {
    if (!isKeyReady() || !isOnline.value) return

    const { data: transactionsData } = await supabase
      .from('transactions')
      .select('*')
      .order('date', { ascending: false })

    if (transactionsData) {
      const decrypted = transactionsData.map(decryptTransaction)
      transactionsStore.setTransactions(decrypted)
    }

    const { data: budgetsData } = await supabase
      .from('budgets')
      .select('*')

    if (budgetsData) {
      const decrypted = budgetsData.map(decryptBudget)
      budgetsStore.setBudgets(decrypted)
    }
  }

  const drainQueue = async () => {
    if (!isKeyReady() || !isOnline.value) return

    const items = syncQueue.getRetryableItems()
    for (const item of items) {
      try {
        switch (item.action) {
          case 'upsert_transaction': {
            const t = item.payload.transaction as Transaction
            const encrypted = encryptTransaction(t)
            const { error } = await supabase.from('transactions').upsert(encrypted)
            if (error) throw error
            break
          }
          case 'delete_transaction': {
            const { error } = await supabase.from('transactions').delete().eq('id', item.payload.id as string)
            if (error) throw error
            break
          }
          case 'upsert_budget': {
            const b = item.payload.budget as Budget
            const encrypted = encryptBudget(b)
            const { error } = await supabase.from('budgets').upsert(encrypted)
            if (error) throw error
            break
          }
          case 'delete_budget': {
            const { error } = await supabase.from('budgets').delete().eq('id', item.payload.id as string)
            if (error) throw error
            break
          }
        }
        syncQueue.dequeue(item.id)
      } catch (err) {
        console.warn(`[SyncQueue] Failed item ${item.id} (retry ${item.retries}):`, err)
        syncQueue.incrementRetry(item.id)
        // Continue with next item instead of blocking
      }
    }
  }

  // Auto-drain when coming back online
  watch(isOnline, (online) => {
    if (online) drainQueue()
  })

  return {
    pushTransaction,
    deleteRemoteTransaction,
    pushBudget,
    deleteRemoteBudget,
    loadFromCloud,
    drainQueue,
  }
}
