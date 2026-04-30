import { useTransactionsStore } from '@/stores/transactions'
import { isDateInPeriod } from '@/utils/dates'
import { formatCurrency } from '@/utils/currency'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import * as XLSX from 'xlsx'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { ViewPeriod } from '@/types'

export function useExport() {
  const store = useTransactionsStore()

  const getFiltered = (date: Date, period: ViewPeriod, category?: string) => {
    let result = store.transactions.filter((t) => isDateInPeriod(t.date, date, period))
    if (category) result = result.filter((t) => t.category === category)
    return result
  }

  const exportToExcel = (date: Date, period: ViewPeriod, category?: string) => {
    const filtered = getFiltered(date, period, category)

    const rows = filtered.map((t) => ({
      Fecha: t.date,
      Tipo: t.type === 'income' ? 'Ingreso' : 'Gasto',
      Categoría: t.category,
      Importe: t.amount,
      Concepto: t.concept,
      Nota: t.note,
      Recurrencia: t.recurrence,
    }))

    const worksheet = XLSX.utils.json_to_sheet(rows)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Transacciones')

    const periodLabel = format(date, 'yyyy-MM', { locale: es })
    XLSX.writeFile(workbook, `finflow_${period}_${periodLabel}.xlsx`)
  }

  const exportToCSV = (date: Date, period: ViewPeriod, category?: string) => {
    const filtered = getFiltered(date, period, category)

    const header = 'Fecha,Tipo,Categoría,Importe,Concepto,Nota,Recurrencia\n'
    const rows = filtered
      .map((t) =>
        `${t.date},${t.type},${t.category},${t.amount},"${t.concept}","${t.note}",${t.recurrence}`,
      )
      .join('\n')

    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `finflow_${period}_${format(date, 'yyyy-MM')}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const exportToPDF = (date: Date, period: ViewPeriod, category?: string) => {
    const filtered = getFiltered(date, period, category)

    const totalIncome = filtered
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0)
    const totalExpenses = filtered
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0)
    const balance = totalIncome - totalExpenses

    const periodLabel = format(date, 'MMMM yyyy', { locale: es })

    const doc = new jsPDF()

    doc.setFontSize(18)
    doc.text('FinFlow - Reporte Financiero', 14, 20)

    doc.setFontSize(11)
    doc.setTextColor(100)
    doc.text(`${periodLabel} - ${filtered.length} transacciones`, 14, 28)

    doc.setFontSize(10)
    doc.setTextColor(0, 184, 148)
    doc.text(`Ingresos: ${formatCurrency(totalIncome)}`, 14, 38)
    doc.setTextColor(255, 107, 107)
    doc.text(`Gastos: ${formatCurrency(totalExpenses)}`, 80, 38)
    doc.setTextColor(balance >= 0 ? 0 : 255, balance >= 0 ? 184 : 107, balance >= 0 ? 148 : 107)
    doc.text(`Balance: ${formatCurrency(balance)}`, 146, 38)

    const tableData = filtered.map((t) => [
      t.date,
      t.type === 'income' ? 'Ingreso' : 'Gasto',
      t.category,
      formatCurrency(t.amount),
      t.concept,
      t.note,
    ])

    autoTable(doc, {
      startY: 44,
      head: [['Fecha', 'Tipo', 'Categoría', 'Importe', 'Concepto', 'Nota']],
      body: tableData,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [108, 92, 231] },
    })

    doc.save(`finflow_${period}_${format(date, 'yyyy-MM')}.pdf`)
  }

  return {
    exportToExcel,
    exportToCSV,
    exportToPDF,
  }
}
