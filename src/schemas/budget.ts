import { z } from 'zod'

export const budgetSchema = z.object({
  category: z.string().min(1, 'La categoría es obligatoria'),
  concept: z.string().max(100).default(''),
  period: z.enum(['weekly', 'monthly', 'yearly']),
  limitAmount: z.number().positive('El límite debe ser mayor a 0'),
  isActive: z.boolean().default(true),
})

export type BudgetInput = z.infer<typeof budgetSchema>
