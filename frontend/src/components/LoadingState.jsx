import { CircularProgress, Stack, Typography } from '@mui/material'

// Uso: if (loading) return <LoadingState />
export default function LoadingState({ message = 'Carregando...' }) {
  return (
    <Stack spacing={2} sx={{ py: 6, alignItems: 'center' }}>
      <CircularProgress />
      <Typography color="text.secondary">{message}</Typography>
    </Stack>
  )
}
