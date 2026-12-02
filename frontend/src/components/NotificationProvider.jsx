import { useMemo, useState } from 'react'
import { Alert, Snackbar } from '@mui/material'
import { NotifyContext } from '../hooks/useNotify'

export default function NotificationProvider({ children }) {
  const [notification, setNotification] = useState(null)
  const [open, setOpen] = useState(false)

  const notify = useMemo(() => {
    function show(severity, message) {
      setNotification({ severity, message, key: Date.now() })
      setOpen(true)
    }
    return {
      success: (message) => show('success', message),
      error: (message) => show('error', message),
      info: (message) => show('info', message),
      warning: (message) => show('warning', message),
    }
  }, [])

  function handleClose(event, reason) {
    if (reason === 'clickaway') return
    setOpen(false)
  }

  return (
    <NotifyContext.Provider value={notify}>
      {children}
      <Snackbar
        key={notification?.key}
        open={open}
        autoHideDuration={4000}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleClose} severity={notification?.severity} variant="filled" sx={{ width: '100%' }}>
          {notification?.message}
        </Alert>
      </Snackbar>
    </NotifyContext.Provider>
  )
}
