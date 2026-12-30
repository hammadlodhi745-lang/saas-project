import { salonCurrencyContext } from './salonCurrency'
import type { ReactNode } from 'react'
import type { CurrencyCode } from '../data/settings'

export function SalonCurrencyProvider({
  value,
  children,
}: {
  value: CurrencyCode
  children: ReactNode
}) {
  return (
    <salonCurrencyContext.Provider value={value}>
      {children}
    </salonCurrencyContext.Provider>
  )
}
