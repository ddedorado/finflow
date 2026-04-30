import { useTransactionsStore } from '@/stores/transactions'
import { useSupabaseSync } from './useSupabaseSync'
import { useAuth } from './useAuth'
import { today } from '@/utils/dates'
import * as XLSX from 'xlsx'
import type { Transaction, TransactionType, RecurrencePeriod } from '@/types'

export function useImport() {
  const store = useTransactionsStore()
  const { pushTransaction } = useSupabaseSync()
  const { user } = useAuth()

  const importFromExcel = async (file: File) => {
    const buffer = await file.arrayBuffer()
    const workbook = XLSX.read(buffer)
    const sheet = workbook.Sheets[workbook.SheetNames[0]!]
    if (!sheet) return []

    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet)

    const transactions: Transaction[] = rows.map((row) => ({
      id: crypto.randomUUID(),
      userId: user.value?.id ?? '',
      type: mapType(String(row['Tipo'] ?? 'expense')),
      category: String(row['Categoría'] ?? row['Categoria'] ?? 'other_expense'),
      amount: Number(row['Importe'] ?? 0),
      concept: String(row['Concepto'] ?? ''),
      note: String(row['Observación'] ?? row['Observacion'] ?? ''),
      tags: [],
      date: String(row['Fecha'] ?? today()),
      recurrence: mapRecurrence(String(row['Recurrencia'] ?? 'none')),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }))

    for (const t of transactions) {
      store.addTransaction(t)
      await pushTransaction(t)
    }

    return transactions
  }

  return { importFromExcel }
}

const mapType = (value: string): TransactionType => {
  if (value.toLowerCase().includes('ingreso') || value.toLowerCase() === 'income') {
    return 'income'
  }
  return 'expense'
}

const mapRecurrence = (value: string): RecurrencePeriod => {
  const valid: RecurrencePeriod[] = ['none', 'weekly', 'monthly', 'yearly']
  const lower = value.toLowerCase()
  return valid.find((v) => v === lower) ?? 'none'
}
