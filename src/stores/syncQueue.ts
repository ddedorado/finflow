import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface SyncQueueItem {
  id: string
  action: 'upsert_transaction' | 'delete_transaction' | 'upsert_budget' | 'delete_budget'
  payload: Record<string, unknown>
  createdAt: string
  retries: number
  nextRetryAt: string
}

export const useSyncQueueStore = defineStore('syncQueue', () => {
  const queue = ref<SyncQueueItem[]>([])

  const enqueue = (action: SyncQueueItem['action'], payload: Record<string, unknown>) => {
    // Deduplicate: if same action+payload key already exists, skip
    const payloadId = (payload.transaction as { id?: string })?.id
      ?? (payload.budget as { id?: string })?.id
      ?? (payload.id as string)
    const exists = queue.value.some(
      (item) => item.action === action && (
        (item.payload.transaction as { id?: string })?.id === payloadId
        || (item.payload.budget as { id?: string })?.id === payloadId
        || item.payload.id === payloadId
      ),
    )
    if (exists) return

    queue.value.push({
      id: crypto.randomUUID(),
      action,
      payload,
      createdAt: new Date().toISOString(),
      retries: 0,
      nextRetryAt: new Date().toISOString(),
    })
  }

  const dequeue = (id: string) => {
    queue.value = queue.value.filter((item) => item.id !== id)
  }

  const incrementRetry = (id: string) => {
    const item = queue.value.find((i) => i.id === id)
    if (item) {
      item.retries++
      // Exponential backoff: 2^retries seconds, max 5 min
      const delayMs = Math.min(Math.pow(2, item.retries) * 1000, 300000)
      item.nextRetryAt = new Date(Date.now() + delayMs).toISOString()
    }
  }

  const getRetryableItems = (): SyncQueueItem[] => {
    const now = new Date().toISOString()
    return queue.value.filter((item) => item.nextRetryAt <= now && item.retries < 10)
  }

  const clear = () => {
    queue.value = []
  }

  return { queue, enqueue, dequeue, incrementRetry, getRetryableItems, clear }
}, {
  persist: true,
})
