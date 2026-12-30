import { useContext } from 'react'
import { salonCurrencyContext } from './salonCurrency'

export function useSalonCurrency() {
  return useContext(salonCurrencyContext)
}
