import { createContext } from 'react'
import type { CurrencyCode } from '../data/settings'

export const salonCurrencyContext = createContext<CurrencyCode>('USD')
