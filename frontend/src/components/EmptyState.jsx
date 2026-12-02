import { Stack, Typography } from '@mui/material'
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined'

// Uso: <EmptyState message="Nenhum aluno encontrado." />
export default function EmptyState({ message = 'Nenhum registro encontrado.' }) {
  return (
    <Stack spacing={1} sx={{ py: 6, alignItems: 'center', color: 'text.secondary' }}>
      <InboxOutlinedIcon fontSize="large" />
      <Typography>{message}</Typography>
    </Stack>
  )
}
