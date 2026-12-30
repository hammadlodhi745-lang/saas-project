import type { CurrencyCode } from './settings'

export function formatCurrency(
  amount: number,
  currency: CurrencyCode = 'USD',
  maximumFractionDigits = Number.isInteger(amount) ? 0 : 2,
  notation: Intl.NumberFormatOptions['notation'] = 'standard',
): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits,
    notation,
  }).format(amount)
}
