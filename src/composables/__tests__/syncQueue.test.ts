import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useSyncQueueStore } from '@/stores/syncQueue'

describe('syncQueue store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('enqueues items with unique IDs', () => {
    const queue = useSyncQueueStore()
    queue.enqueue('upsert_transaction', { transaction: { id: 'tx1' } })
    queue.enqueue('delete_transaction', { id: 'tx2' })

    expect(queue.queue).toHaveLength(2)
    expect(queue.queue[0]!.action).toBe('upsert_transaction')
    expect(queue.queue[1]!.action).toBe('delete_transaction')
    expect(queue.queue[0]!.id).not.toBe(queue.queue[1]!.id)
  })

  it('deduplicates items with same action and payload id', () => {
    const queue = useSyncQueueStore()
    queue.enqueue('upsert_transaction', { transaction: { id: 'tx1' } })
    queue.enqueue('upsert_transaction', { transaction: { id: 'tx1' } })

    expect(queue.queue).toHaveLength(1)
  })

  it('dequeues item by ID', () => {
    const queue = useSyncQueueStore()
    queue.enqueue('upsert_transaction', { transaction: { id: 'tx1' } })
    queue.enqueue('delete_transaction', { id: 'tx2' })

    const firstId = queue.queue[0]!.id
    queue.dequeue(firstId)

    expect(queue.queue).toHaveLength(1)
    expect(queue.queue[0]!.action).toBe('delete_transaction')
  })

  it('clears all items', () => {
    const queue = useSyncQueueStore()
    queue.enqueue('upsert_transaction', { transaction: { id: 'tx1' } })
    queue.enqueue('upsert_budget', { budget: { id: 'b1' } })

    queue.clear()
    expect(queue.queue).toHaveLength(0)
  })

  it('preserves order (FIFO)', () => {
    const queue = useSyncQueueStore()
    queue.enqueue('upsert_transaction', { transaction: { id: 'first' } })
    queue.enqueue('delete_transaction', { id: 'second' })
    queue.enqueue('upsert_budget', { budget: { id: 'third' } })

    expect((queue.queue[0]!.payload.transaction as { id: string }).id).toBe('first')
    expect(queue.queue[1]!.payload.id).toBe('second')
    expect((queue.queue[2]!.payload.budget as { id: string }).id).toBe('third')
  })

  it('sets createdAt and retries = 0', () => {
    const queue = useSyncQueueStore()
    const before = new Date().toISOString()
    queue.enqueue('upsert_transaction', { transaction: { id: 'tx1' } })
    const after = new Date().toISOString()

    const item = queue.queue[0]!
    expect(item.createdAt >= before).toBe(true)
    expect(item.createdAt <= after).toBe(true)
    expect(item.retries).toBe(0)
  })

  it('incrementRetry increases retries and delays nextRetryAt', () => {
    const queue = useSyncQueueStore()
    queue.enqueue('upsert_transaction', { transaction: { id: 'tx1' } })

    const item = queue.queue[0]!
    const beforeRetry = item.nextRetryAt

    queue.incrementRetry(item.id)

    expect(item.retries).toBe(1)
    expect(item.nextRetryAt > beforeRetry).toBe(true)
  })

  it('getRetryableItems only returns items ready for retry', () => {
    const queue = useSyncQueueStore()
    queue.enqueue('upsert_transaction', { transaction: { id: 'tx1' } })
    queue.enqueue('delete_transaction', { id: 'tx2' })

    // Both should be retryable immediately
    expect(queue.getRetryableItems()).toHaveLength(2)

    // Increment one so its nextRetryAt is in the future
    queue.incrementRetry(queue.queue[0]!.id)
    expect(queue.getRetryableItems()).toHaveLength(1)
  })
})
