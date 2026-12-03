import { useEffect, useState } from 'react'
import { Box, Paper, Typography } from '@mui/material'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import LoadingState from '../../components/LoadingState'
import PageHeader from '../../components/PageHeader'
import { STATUS_OPTIONS } from '../../constants/tcc'
import api from '../../services/api'
import { STATUS_COLORS } from '../../theme/statusColors'

export default function DashboardPage() {
  const [estatisticas, setEstatisticas] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let ignore = false

    api.get('/tccs/estatisticas/')
      .then((response) => {
        if (ignore) return

        setEstatisticas(response.data)
        setError(null)
      })
      .catch((err) => {
        if (!ignore) setError(err)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [reloadCount])

  function handleRetry() {
    setLoading(true)
    setError(null)
    setReloadCount((count) => count + 1)
  }

  const statusCards = STATUS_OPTIONS.map(({ value, label }) => ({
    label,
    total: estatisticas?.por_status?.[label] ?? 0,
    color: STATUS_COLORS[value],
  }))

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Visão geral dos TCCs cadastrados" />

      {loading ? (
        <LoadingState message="Carregando estatísticas..." />
      ) : error ? (
        <ErrorState
          message="Não foi possível carregar as estatísticas."
          onRetry={handleRetry}
        />
      ) : !estatisticas ? (
        <EmptyState message="Nenhuma estatística disponível." />
      ) : (
        <>
          <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
            <Typography variant="overline" color="text.secondary">
              Total de TCCs
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 700 }}>
              {estatisticas.total_geral ?? 0}
            </Typography>
          </Paper>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(2, minmax(0, 1fr))',
                md: 'repeat(4, minmax(0, 1fr))',
              },
              gap: 2,
            }}
          >
            {statusCards.map(({ label, total, color }) => (
              <Paper
                key={label}
                variant="outlined"
                sx={{ p: 2.5, borderLeft: `4px solid ${color}` }}
              >
                <Typography color="text.secondary">{label}</Typography>
                <Typography variant="h4" sx={{ color, mt: 1 }}>
                  {total}
                </Typography>
              </Paper>
            ))}
          </Box>
        </>
      )}
    </>
  )
}
