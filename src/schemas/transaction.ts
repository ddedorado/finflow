import { z } from 'zod'

export const transactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  category: z.string().min(1, 'La categoría es obligatoria'),
  amount: z.number().positive('El importe debe ser mayor a 0'),
  concept: z.string().default(''),
  note: z.string().default(''),
  tags: z.array(z.string()).default([]),
  date: z.string().min(1, 'La fecha es obligatoria'),
  recurrence: z.enum(['none', 'weekly', 'monthly', 'yearly']).default('none'),
})

export type TransactionInput = z.infer<typeof transactionSchema>
