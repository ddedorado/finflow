import { DEFAULT_CURRENCY, DEFAULT_LOCALE } from './constants'

export const formatCurrency = (
  amount: number,
  currency = DEFAULT_CURRENCY,
  locale = DEFAULT_LOCALE,
): string => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export const formatAmount = (amount: number): string => {
  return amount.toFixed(2)
}

export const parseAmount = (value: string): number => {
  const cleaned = value.replace(/[^\d.,\-]/g, '').replace(',', '.')
  const parsed = parseFloat(cleaned)
  return isNaN(parsed) ? 0 : parsed
}
