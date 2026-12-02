import { useState } from 'react'
import { Box, MenuItem, Select } from '@mui/material'
import { STATUS_OPTIONS } from '../constants/tcc'
import useNotify from '../hooks/useNotify'
import api from '../services/api'
import StatusBadge from './StatusBadge'

// Troca o status de um TCC direto na API (PATCH) e avisa o resultado.
// Uso: <StatusSelect tcc={tcc} onChange={(tccAtualizado) => ...} />
export default function StatusSelect({ tcc, onChange }) {
  const [saving, setSaving] = useState(false)
  const notify = useNotify()

  async function handleChange(event) {
    const status = event.target.value
    setSaving(true)
    try {
      const response = await api.patch(`/tccs/${tcc.id}/`, { status })
      onChange(response.data)
      notify.success(`Status alterado para "${response.data.status_display}".`)
    } catch {
      notify.error('Não foi possível alterar o status. Tente de novo.')
    } finally {
      setSaving(false)
    }
  }

  return (
    // Impede que o clique no seletor (ou no menu dele) chegue à linha da tabela
    <Box onClick={(event) => event.stopPropagation()} sx={{ display: 'inline-flex' }}>
      <Select
        value={tcc.status}
        onChange={handleChange}
        disabled={saving}
        variant="standard"
        disableUnderline
        renderValue={(value) => <StatusBadge status={value} />}
        inputProps={{ 'aria-label': 'Alterar status' }}
        sx={{ '& .MuiSelect-select': { display: 'flex', py: 0.5 } }}
      >
        {STATUS_OPTIONS.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            <StatusBadge status={option.value} />
          </MenuItem>
        ))}
      </Select>
    </Box>
  )
}
