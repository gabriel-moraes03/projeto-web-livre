import { useEffect, useState } from 'react'
import { Box, Paper, Typography } from '@mui/material'
import { useTheme } from '@mui/material/styles'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import LoadingState from '../../components/LoadingState'
import PageHeader from '../../components/PageHeader'
import {
  IDIOMA_OPTIONS,
  SEMESTRE_OPTIONS,
  STATUS_OPTIONS,
  TIPO_OPTIONS,
} from '../../constants/tcc'
import api from '../../services/api'
import { STATUS_COLORS } from '../../theme/statusColors'

function rankingData(values) {
  return Object.entries(values ?? {})
    .filter(([name, total]) => name && total > 0)
    .map(([name, total]) => ({ name, total }))
    .sort((first, second) => (
      second.total - first.total ||
      first.name.localeCompare(second.name, 'pt-BR')
    ))
}

function RankingChart({ title, data, color }) {
  return (
    <Paper variant="outlined" sx={{ p: 3, minWidth: 0 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        {title}
      </Typography>

      {data.length === 0 ? (
        <EmptyState message="Nenhum TCC para exibir no gráfico." />
      ) : (
        <Box sx={{ maxHeight: 520, overflowY: 'auto' }}>
          <ResponsiveContainer
            width="100%"
            height={Math.max(260, data.length * 40 + 40)}
          >
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 5, right: 20, bottom: 5, left: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" allowDecimals={false} />
              <YAxis
                type="category"
                dataKey="name"
                width={150}
                tick={{ fontSize: 12 }}
                tickFormatter={(name) => (
                  name.length > 22 ? `${name.slice(0, 19)}...` : name
                )}
              />
              <Tooltip formatter={(value) => `${value} TCCs`} />
              <Bar
                dataKey="total"
                name="TCCs"
                fill={color}
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      )}
    </Paper>
  )
}

export default function DashboardPage() {
  const theme = useTheme()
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

  const statusChartData = statusCards
    .filter(({ total }) => total > 0)
    .map(({ label, total, color }) => ({
      name: label,
      value: total,
      fill: color,
    }))

  const tipoChartData = TIPO_OPTIONS.map(({ label }) => ({
    name: label,
    total: estatisticas?.por_tipo?.[label] ?? 0,
  }))

  const idiomaChartData = IDIOMA_OPTIONS.map(({ label }) => ({
    name: label,
    total: estatisticas?.por_idioma?.[label] ?? 0,
  }))

  const semestreChartData = SEMESTRE_OPTIONS
    .map(({ label }) => ({
      name: label,
      total: estatisticas?.por_semestre?.[label] ?? 0,
    }))
    .filter(({ total }) => total > 0)

  const orientadorChartData = rankingData(estatisticas?.por_orientador)
  const cursoChartData = rankingData(estatisticas?.por_curso)
  const departamentoChartData = rankingData(estatisticas?.por_departamento)
  const unidadeChartData = rankingData(estatisticas?.por_unidade_academica)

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

          <Paper variant="outlined" sx={{ p: 3, mt: 3, minWidth: 0 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Distribuição por status
            </Typography>

            {statusChartData.length === 0 ? (
              <EmptyState message="Nenhum TCC para exibir no gráfico." />
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie
                    data={statusChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    innerRadius={65}
                    outerRadius={105}
                    paddingAngle={2}
                  />
                  <Tooltip formatter={(value) => `${value} TCCs`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </Paper>

          <Paper variant="outlined" sx={{ p: 3, mt: 3, minWidth: 0 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              TCCs por tipo
            </Typography>

            {tipoChartData.every(({ total }) => total === 0) ? (
              <EmptyState message="Nenhum TCC para exibir no gráfico." />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={tipoChartData}
                  layout="vertical"
                  margin={{ top: 5, right: 20, bottom: 5, left: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={145}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip formatter={(value) => `${value} TCCs`} />
                  <Bar
                    dataKey="total"
                    name="TCCs"
                    fill={theme.palette.primary.main}
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Paper>

          <Paper variant="outlined" sx={{ p: 3, mt: 3, minWidth: 0 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              TCCs por idioma
            </Typography>

            {idiomaChartData.every(({ total }) => total === 0) ? (
              <EmptyState message="Nenhum TCC para exibir no gráfico." />
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart
                  data={idiomaChartData}
                  layout="vertical"
                  margin={{ top: 5, right: 20, bottom: 5, left: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={100}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip formatter={(value) => `${value} TCCs`} />
                  <Bar
                    dataKey="total"
                    name="TCCs"
                    fill={theme.palette.primary.main}
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Paper>

          <Paper variant="outlined" sx={{ p: 3, mt: 3, minWidth: 0 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              TCCs por semestre de defesa
            </Typography>

            {semestreChartData.length === 0 ? (
              <EmptyState message="Nenhum semestre de defesa para exibir." />
            ) : (
              <ResponsiveContainer
                width="100%"
                height={Math.max(260, semestreChartData.length * 36 + 40)}
              >
                <BarChart
                  data={semestreChartData}
                  layout="vertical"
                  margin={{ top: 5, right: 20, bottom: 5, left: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={75}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip formatter={(value) => `${value} TCCs`} />
                  <Bar
                    dataKey="total"
                    name="TCCs"
                    fill={theme.palette.primary.main}
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Paper>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' },
              gap: 2,
              mt: 3,
            }}
          >
            <RankingChart
              title="TCCs por orientador"
              data={orientadorChartData}
              color={theme.palette.primary.main}
            />
            <RankingChart
              title="TCCs por curso"
              data={cursoChartData}
              color={theme.palette.primary.main}
            />
            <RankingChart
              title="TCCs por departamento"
              data={departamentoChartData}
              color={theme.palette.primary.main}
            />
            <RankingChart
              title="TCCs por unidade acadêmica"
              data={unidadeChartData}
              color={theme.palette.primary.main}
            />
          </Box>
        </>
      )}
    </>
  )
}
