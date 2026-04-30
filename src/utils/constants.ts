import type { CategoryConfig } from '@/types'

export const DEFAULT_CURRENCY = 'EUR'
export const DEFAULT_LOCALE = 'es-ES'

export const BUDGET_ALERT_THRESHOLD = 0.8
export const BUDGET_EXCEEDED_THRESHOLD = 1.0

export const ENCRYPTION_ITERATIONS = 100000
export const ENCRYPTION_KEY_SIZE = 256

export const DEFAULT_CATEGORIES: CategoryConfig[] = [
  { id: 'housing', name: 'Vivienda', icon: 'Home', color: '#6C5CE7', type: 'expense' },
  { id: 'food', name: 'Alimentación', icon: 'ShoppingCart', color: '#00B894', type: 'expense' },
  { id: 'transport', name: 'Transporte', icon: 'Car', color: '#0984E3', type: 'expense' },
  { id: 'entertainment', name: 'Ocio', icon: 'Gamepad2', color: '#E17055', type: 'expense' },
  { id: 'health', name: 'Salud', icon: 'Heart', color: '#FF6B6B', type: 'expense' },
  { id: 'shopping', name: 'Compras', icon: 'ShoppingBag', color: '#FDCB6E', type: 'expense' },
  { id: 'education', name: 'Educación', icon: 'GraduationCap', color: '#A29BFE', type: 'expense' },
  { id: 'subscriptions', name: 'Suscripciones', icon: 'Repeat', color: '#FD79A8', type: 'expense' },
  { id: 'utilities', name: 'Servicios', icon: 'Zap', color: '#FAB1A0', type: 'expense' },
  { id: 'other_expense', name: 'Otros gastos', icon: 'MoreHorizontal', color: '#636E72', type: 'expense' },
  { id: 'salary', name: 'Salario', icon: 'Briefcase', color: '#00B894', type: 'income' },
  { id: 'freelance', name: 'Freelance', icon: 'Laptop', color: '#00CEC9', type: 'income' },
  { id: 'investments', name: 'Inversiones', icon: 'TrendingUp', color: '#6C5CE7', type: 'income' },
  { id: 'other_income', name: 'Otros ingresos', icon: 'Plus', color: '#55EFC4', type: 'income' },
]
