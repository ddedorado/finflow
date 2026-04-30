export type TransactionType = 'income' | 'expense'

export type RecurrencePeriod = 'none' | 'weekly' | 'monthly' | 'yearly'

export type BudgetPeriod = 'weekly' | 'monthly' | 'yearly'

export type ViewPeriod = 'week' | 'month' | 'year'

export interface Transaction {
  id: string
  userId: string
  type: TransactionType
  category: string
  amount: number
  concept: string
  note: string
  tags: string[]
  date: string
  recurrence: RecurrencePeriod
  createdAt: string
  updatedAt: string
}

export interface EncryptedTransaction {
  id: string
  user_id: string
  type: TransactionType
  category: string
  encrypted_amount: string
  encrypted_concept: string
  encrypted_notes: string
  encrypted_tags: string
  date: string
  recurrence: RecurrencePeriod
  created_at: string
  updated_at: string
}

export interface Budget {
  id: string
  userId: string
  category: string
  concept: string
  period: BudgetPeriod
  limitAmount: number
  isActive: boolean
  createdAt: string
}

export interface EncryptedBudget {
  id: string
  user_id: string
  category: string
  encrypted_concept: string
  period: BudgetPeriod
  encrypted_limit_amount: string
  is_active: boolean
  created_at: string
}

export interface BalanceSummary {
  totalIncome: number
  totalExpenses: number
  balance: number
  byCategory: Record<string, number>
}

export interface UserSettings {
  currency: string
  locale: string
  darkMode: boolean
  categories: CategoryConfig[]
}

export interface CategoryConfig {
  id: string
  name: string
  icon: string
  color: string
  type: TransactionType | 'both'
}

export interface SavingsGoal {
  id: string
  userId: string
  name: string
  targetAmount: number
  currentAmount: number
  deadline: string
  createdAt: string
}
