import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useTransactionsStore } from '@/stores/transactions'
import { useBalance } from '@/composables/useBalance'
import type { Transaction } from '@/types'

const makeTx = (overrides: Partial<Transaction> = {}): Transaction => ({
  id: crypto.randomUUID(),
  userId: 'user-1',
  type: 'expense',
  category: 'food',
  amount: 25.5,
  concept: 'Almuerzo',
  note: '',
  tags: [],
  date: '2026-04-15',
  recurrence: 'none',
  createdAt: '2026-04-15T10:00:00Z',
  updatedAt: '2026-04-15T10:00:00Z',
  ...overrides,
})

describe('useBalance logic', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('calculates balance for a month correctly', () => {
    const store = useTransactionsStore()
    store.setTransactions([
      makeTx({ type: 'income', amount: 2000, date: '2026-04-01' }),
      makeTx({ type: 'expense', amount: 500, date: '2026-04-05', category: 'housing' }),
      makeTx({ type: 'expense', amount: 200, date: '2026-04-10', category: 'food' }),
      makeTx({ type: 'income', amount: 100, date: '2026-03-31' }), // Outside April
      makeTx({ type: 'expense', amount: 50, date: '2026-05-01' }), // Outside April
    ])

    const { getBalanceForPeriod } = useBalance()
    const summary = getBalanceForPeriod(new Date('2026-04-15'), 'month')

    expect(summary.totalIncome).toBe(2000)
    expect(summary.totalExpenses).toBe(700)
    expect(summary.balance).toBe(1300)
    expect(summary.byCategory).toEqual({ housing: 500, food: 200 })
  })

  it('returns zeros when no transactions', () => {
    const store = useTransactionsStore()
    store.setTransactions([])

    const { getBalanceForPeriod } = useBalance()
    const summary = getBalanceForPeriod(new Date('2026-04-15'), 'month')

    expect(summary.totalIncome).toBe(0)
    expect(summary.totalExpenses).toBe(0)
    expect(summary.balance).toBe(0)
    expect(summary.byCategory).toEqual({})
  })

  it('aggregates multiple expenses in same category', () => {
    const store = useTransactionsStore()
    store.setTransactions([
      makeTx({ type: 'expense', amount: 30, date: '2026-04-10', category: 'food' }),
      makeTx({ type: 'expense', amount: 45, date: '2026-04-12', category: 'food' }),
      makeTx({ type: 'expense', amount: 100, date: '2026-04-14', category: 'transport' }),
    ])

    const { getBalanceForPeriod } = useBalance()
    const summary = getBalanceForPeriod(new Date('2026-04-15'), 'month')

    expect(summary.byCategory.food).toBe(75)
    expect(summary.byCategory.transport).toBe(100)
  })

  it('works with weekly period', () => {
    const store = useTransactionsStore()
    store.setTransactions([
      makeTx({ type: 'expense', amount: 10, date: '2026-04-13' }), // Monday W16
      makeTx({ type: 'expense', amount: 20, date: '2026-04-14' }), // Tuesday W16
      makeTx({ type: 'expense', amount: 99, date: '2026-04-20' }), // Next week
    ])

    const { getBalanceForPeriod } = useBalance()
    const summary = getBalanceForPeriod(new Date('2026-04-14'), 'week')

    expect(summary.totalExpenses).toBe(30)
  })
})
