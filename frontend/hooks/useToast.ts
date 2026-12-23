import { createContext, useContext } from 'react'

export type ShowToast = (message: string, kind?: 'success' | 'error') => void

export const ToastContext = createContext<ShowToast | null>(null)

export function useToast(): ShowToast {
  const value = useContext(ToastContext)
  if (!value) throw new Error('useToast must be used inside ToastProvider')
  return value
}
