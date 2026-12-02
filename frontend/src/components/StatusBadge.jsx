import { Chip } from '@mui/material'
import { STATUS_OPTIONS } from '../constants/tcc'
import { STATUS_COLORS } from '../theme/statusColors'

// Uso: <StatusBadge status={tcc.status} />
export default function StatusBadge({ status, size = 'small' }) {
  const option = STATUS_OPTIONS.find((item) => item.value === status)

  return (
    <Chip
      label={option ? option.label : 'Desconhecido'}
      size={size}
      sx={{ bgcolor: STATUS_COLORS[status] || 'grey.500', color: '#fff' }}
    />
  )
}
