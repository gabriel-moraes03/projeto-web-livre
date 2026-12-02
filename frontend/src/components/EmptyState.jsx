import { Box, Stack, Typography } from '@mui/material'
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined'

// Uso: <EmptyState message="Nenhum aluno encontrado." />
export default function EmptyState({ message = 'Nenhum registro encontrado.' }) {
  return (
    <Stack spacing={1.5} sx={{ py: 7, alignItems: 'center', color: 'text.secondary' }}>
      <Box sx={{ display: 'grid', placeItems: 'center', width: 56, height: 56, borderRadius: '50%', bgcolor: '#F1E7DA' }}>
        <InboxOutlinedIcon sx={{ color: 'primary.light' }} />
      </Box>
      <Typography>{message}</Typography>
    </Stack>
  )
}
