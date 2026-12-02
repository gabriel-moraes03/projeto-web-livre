import { createContext, useContext } from 'react'

export const NotifyContext = createContext(null)

// Uso: const notify = useNotify(); notify.success('Salvo!'); notify.error('Falhou.')
// Precisa estar dentro do <NotificationProvider> (já está no main.jsx).
export default function useNotify() {
  return useContext(NotifyContext)
}
