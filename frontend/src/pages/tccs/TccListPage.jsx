import { useEffect, useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import {
  Box,
  Button,
  ButtonBase,
  Chip,
  IconButton,
  Link,
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import AddIcon from '@mui/icons-material/Add'
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf'
import DataTable from '../../components/DataTable'
import PageHeader from '../../components/PageHeader'
import PersonAvatar from '../../components/PersonAvatar'
import StatusSelect from '../../components/StatusSelect'
import { SEMESTRE_OPTIONS, STATUS_OPTIONS, TIPO_OPTIONS } from '../../constants/tcc'
import useLookups from '../../hooks/useLookups'
import api from '../../services/api'
import { STATUS_COLORS } from '../../theme/statusColors'

// Campo de seleção usado nos filtros, com a opção "Todos"
function FilterSelect({ label, value, onChange, options }) {
  return (
    <TextField
      select
      size="small"
      label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      sx={{ minWidth: 170 }}
    >
      <MenuItem value="">Todos</MenuItem>
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  )
}

// Card com a contagem de um status. Clicar nele filtra a lista por esse status.
function StatusCard({ label, count, total, color, selected, loading, onClick, sx }) {
  const percent = total ? Math.round((count / total) * 100) : 0

  return (
    <Paper
      variant="outlined"
      sx={{
        ...sx,
        borderColor: selected ? color : undefined,
        bgcolor: selected ? alpha(color, 0.06) : undefined,
        boxShadow: selected ? `inset 0 0 0 1px ${color}` : undefined,
        transition: 'transform 150ms, box-shadow 150ms',
        '&:hover': { transform: 'translateY(-2px)' },
      }}
    >
      <ButtonBase
        onClick={onClick}
        aria-pressed={selected}
        sx={{ display: 'block', width: '100%', textAlign: 'left', p: 2, borderRadius: 'inherit' }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: color }} />
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
            {label}
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'baseline', mt: 1 }}>
          <Typography variant="h4" component="span">
            {loading ? <Skeleton width={40} /> : count}
          </Typography>
          {!loading && total > 0 && (
            <Typography variant="body2" color="text.secondary">
              {percent}%
            </Typography>
          )}
        </Stack>
        {/* Barrinha com a proporção do total */}
        <Box sx={{ mt: 1.5, height: 4, borderRadius: 2, bgcolor: alpha(color, 0.15), overflow: 'hidden' }}>
          <Box sx={{ width: `${loading ? 0 : percent}%`, height: '100%', bgcolor: color, transition: 'width 400ms' }} />
        </Box>
      </ButtonBase>
    </Paper>
  )
}

export default function TccListPage() {
  const navigate = useNavigate()
  const lookups = useLookups()

  const [tccs, setTccs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [reloadCount, setReloadCount] = useState(0)

  const [status, setStatus] = useState('')
  const [tipo, setTipo] = useState('')
  const [semestre, setSemestre] = useState('')

  // Busca no servidor por título e resumo (?search=). Roda de novo quando a busca muda.
  useEffect(() => {
    let ignore = false // descarta respostas de buscas antigas que chegarem atrasadas
    const params = search ? { search } : {}

    api
      .get('/tccs/', { params })
      .then((response) => {
        if (ignore) return
        setTccs(response.data)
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
  }, [search, reloadCount])

  function handleSearch(searchText) {
    if (searchText === search) return
    setLoading(true)
    setSearch(searchText)
  }

  function handleRetry() {
    setLoading(true)
    setReloadCount((count) => count + 1)
  }

  function replaceTcc(updated) {
    setTccs((current) => current.map((tcc) => (tcc.id === updated.id ? updated : tcc)))
  }

  function clearFilters() {
    setStatus('')
    setTipo('')
    setSemestre('')
  }

  // Filtros feitos no front, sobre o resultado da busca.
  // Os cards de status contam os TCCs já filtrados por tipo e semestre.
  const tccsByTipoESemestre = tccs.filter(
    (tcc) => (!tipo || tcc.tipo === tipo) && (!semestre || tcc.semestre_letivo_defesa === semestre),
  )
  const filteredTccs = tccsByTipoESemestre.filter((tcc) => !status || tcc.status === status)

  const isLoading = loading || lookups.loading

  // Chips dos filtros ativos, cada um com um "x" para remover
  const activeFilters = [
    search && { label: `Busca: "${search}"`, onDelete: null },
    status && { label: `Status: ${STATUS_OPTIONS.find((o) => o.value === status).label}`, onDelete: () => setStatus('') },
    tipo && { label: `Tipo: ${TIPO_OPTIONS.find((o) => o.value === tipo).label}`, onDelete: () => setTipo('') },
    semestre && { label: `Semestre: ${semestre}`, onDelete: () => setSemestre('') },
  ].filter(Boolean)

  const columns = [
    {
      field: 'titulo',
      label: 'Trabalho',
      render: (tcc) => (
        <Box sx={{ minWidth: 220 }}>
          <Link
            component={RouterLink}
            to={`/tccs/${tcc.id}`}
            underline="hover"
            color="text.primary"
            sx={{ fontWeight: 600, lineHeight: 1.4 }}
            onClick={(event) => event.stopPropagation()}
          >
            {tcc.titulo}
          </Link>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
            {tcc.tipo_display} · {tcc.idioma_display}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'aluno',
      label: 'Aluno',
      getValue: (tcc) => lookups.alunos[tcc.aluno],
      render: (tcc) => (
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <PersonAvatar name={lookups.alunos[tcc.aluno]} size={32} />
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {lookups.alunos[tcc.aluno] || '—'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {lookups.cursoDoAluno[tcc.aluno]}
            </Typography>
          </Box>
        </Stack>
      ),
    },
    { field: 'orientador', label: 'Orientador', getValue: (tcc) => lookups.professores[tcc.orientador] || '—' },
    {
      field: 'semestre',
      label: 'Defesa',
      render: (tcc) =>
        tcc.semestre_letivo_defesa || (
          <Typography variant="body2" color="text.secondary">
            —
          </Typography>
        ),
    },
    {
      field: 'status',
      label: 'Status',
      render: (tcc) => <StatusSelect tcc={tcc} onChange={replaceTcc} />,
    },
    {
      field: 'arquivo',
      label: 'PDF',
      align: 'center',
      render: (tcc) =>
        tcc.arquivo ? (
          <Tooltip title="Abrir PDF em nova aba">
            <IconButton
              href={tcc.arquivo}
              target="_blank"
              rel="noopener noreferrer"
              size="small"
              aria-label={`Abrir PDF de ${tcc.titulo}`}
              onClick={(event) => event.stopPropagation()}
              sx={{ color: 'error.main', bgcolor: alpha(STATUS_COLORS[3], 0.08) }}
            >
              <PictureAsPdfIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        ) : (
          <Typography variant="body2" color="text.disabled">
            —
          </Typography>
        ),
    },
  ]

  return (
    <>
      <PageHeader
        title="TCCs"
        subtitle="Acompanhe os trabalhos de conclusão de curso e atualize o status de cada um."
        actions={
          <Button component={RouterLink} to="/tccs/novo" variant="contained" size="large" startIcon={<AddIcon />}>
            Novo TCC
          </Button>
        }
      />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', lg: 'repeat(5, 1fr)' },
          gap: 2,
          mb: 3,
        }}
      >
        <StatusCard
          label="Todos"
          count={tccsByTipoESemestre.length}
          total={tccsByTipoESemestre.length}
          color="#6B4A32"
          selected={!status}
          loading={isLoading}
          onClick={() => setStatus('')}
          sx={{ gridColumn: { xs: 'span 2', sm: 'auto' } }} // no celular ocupa a linha toda
        />
        {STATUS_OPTIONS.map((option) => (
          <StatusCard
            key={option.value}
            label={option.label}
            count={tccsByTipoESemestre.filter((tcc) => tcc.status === option.value).length}
            total={tccsByTipoESemestre.length}
            color={STATUS_COLORS[option.value]}
            selected={status === option.value}
            loading={isLoading}
            onClick={() => setStatus(status === option.value ? '' : option.value)}
          />
        ))}
      </Box>

      {activeFilters.length > 0 && !isLoading && (
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center', mb: 2 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mr: 0.5 }}>
            {filteredTccs.length} {filteredTccs.length === 1 ? 'resultado' : 'resultados'} para
          </Typography>
          {activeFilters.map((filter) => (
            <Chip
              key={filter.label}
              label={filter.label}
              size="small"
              onDelete={filter.onDelete || undefined}
              sx={{ bgcolor: '#EFE3D3', color: 'primary.dark' }}
            />
          ))}
          {(status || tipo || semestre) && (
            <Button size="small" color="inherit" onClick={clearFilters}>
              Limpar filtros
            </Button>
          )}
        </Stack>
      )}

      <DataTable
        columns={columns}
        rows={filteredTccs}
        loading={isLoading}
        error={error || lookups.error}
        onRetry={handleRetry}
        onSearch={handleSearch}
        onRowClick={(tcc) => navigate(`/tccs/${tcc.id}`)}
        searchPlaceholder="Buscar por título ou resumo..."
        emptyMessage={
          activeFilters.length > 0 ? 'Nenhum TCC encontrado com esses critérios.' : 'Nenhum TCC cadastrado ainda.'
        }
        filters={
          <>
            <FilterSelect label="Tipo" value={tipo} onChange={setTipo} options={TIPO_OPTIONS} />
            <FilterSelect label="Semestre" value={semestre} onChange={setSemestre} options={SEMESTRE_OPTIONS} />
          </>
        }
      />
    </>
  )
}
