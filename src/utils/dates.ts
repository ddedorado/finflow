import {
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  format,
  parseISO,
  isWithinInterval,
  addWeeks,
  addMonths,
  addYears,
} from 'date-fns'
import { es } from 'date-fns/locale'
import type { ViewPeriod, RecurrencePeriod } from '@/types'

export const getDateRange = (date: Date, period: ViewPeriod) => {
  switch (period) {
    case 'week':
      return { start: startOfWeek(date, { locale: es }), end: endOfWeek(date, { locale: es }) }
    case 'month':
      return { start: startOfMonth(date), end: endOfMonth(date) }
    case 'year':
      return { start: startOfYear(date), end: endOfYear(date) }
  }
}

export const isDateInPeriod = (dateStr: string, referenceDate: Date, period: ViewPeriod): boolean => {
  const date = parseISO(dateStr)
  const { start, end } = getDateRange(referenceDate, period)
  return isWithinInterval(date, { start, end })
}

export const formatDate = (dateStr: string, pattern = 'dd MMM yyyy'): string => {
  return format(parseISO(dateStr), pattern, { locale: es })
}

export const formatPeriodLabel = (date: Date, period: ViewPeriod): string => {
  switch (period) {
    case 'week': {
      const start = startOfWeek(date, { locale: es })
      const end = endOfWeek(date, { locale: es })
      return `${format(start, 'dd MMM', { locale: es })} - ${format(end, 'dd MMM', { locale: es })}`
    }
    case 'month':
      return format(date, 'MMMM yyyy', { locale: es })
    case 'year':
      return format(date, 'yyyy')
  }
}

export const getNextOccurrence = (dateStr: string, recurrence: RecurrencePeriod): string => {
  const date = parseISO(dateStr)
  switch (recurrence) {
    case 'weekly':
      return format(addWeeks(date, 1), 'yyyy-MM-dd')
    case 'monthly':
      return format(addMonths(date, 1), 'yyyy-MM-dd')
    case 'yearly':
      return format(addYears(date, 1), 'yyyy-MM-dd')
    default:
      return dateStr
  }
}

export const today = (): string => format(new Date(), 'yyyy-MM-dd')
