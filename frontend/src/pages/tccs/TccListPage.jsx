import { useEffect, useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { Button, IconButton, Link, MenuItem, TextField, Tooltip } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf'
import DataTable from '../../components/DataTable'
import PageHeader from '../../components/PageHeader'
import StatusSelect from '../../components/StatusSelect'
import { SEMESTRE_OPTIONS, STATUS_OPTIONS, TIPO_OPTIONS } from '../../constants/tcc'
import useLookups from '../../hooks/useLookups'
import api from '../../services/api'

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

export default function TccListPage() {
  const navigate = useNavigate()
  const lookups = useLookups()

  const [tccs, setTccs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')

  const [status, setStatus] = useState('')
  const [tipo, setTipo] = useState('')
  const [semestre, setSemestre] = useState('')

  const [reloadCount, setReloadCount] = useState(0)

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

  // Filtros feitos no front, sobre o resultado da busca
  const filteredTccs = tccs.filter(
    (tcc) =>
      (!status || tcc.status === status) &&
      (!tipo || tcc.tipo === tipo) &&
      (!semestre || tcc.semestre_letivo_defesa === semestre),
  )

  const hasFilters = status || tipo || semestre

  const columns = [
    {
      field: 'titulo',
      label: 'Título',
      render: (tcc) => (
        <Link
          component={RouterLink}
          to={`/tccs/${tcc.id}`}
          underline="hover"
          color="inherit"
          sx={{ fontWeight: 500 }}
          onClick={(event) => event.stopPropagation()}
        >
          {tcc.titulo}
        </Link>
      ),
    },
    { field: 'aluno', label: 'Aluno', getValue: (tcc) => lookups.alunos[tcc.aluno] },
    { field: 'orientador', label: 'Orientador', getValue: (tcc) => lookups.professores[tcc.orientador] },
    { field: 'tipo', label: 'Tipo', getValue: (tcc) => tcc.tipo_display },
    { field: 'semestre', label: 'Semestre', getValue: (tcc) => tcc.semestre_letivo_defesa || '—' },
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
          <Tooltip title="Abrir PDF">
            <IconButton
              href={tcc.arquivo}
              target="_blank"
              rel="noopener noreferrer"
              size="small"
              color="primary"
              aria-label={`Abrir PDF de ${tcc.titulo}`}
              onClick={(event) => event.stopPropagation()}
            >
              <PictureAsPdfIcon />
            </IconButton>
          </Tooltip>
        ) : (
          '—'
        ),
    },
  ]

  return (
    <>
      <PageHeader
        title="TCCs"
        actions={
          <Button component={RouterLink} to="/tccs/novo" variant="contained" startIcon={<AddIcon />}>
            Novo TCC
          </Button>
        }
      />

      <DataTable
        columns={columns}
        rows={filteredTccs}
        loading={loading || lookups.loading}
        error={error || lookups.error}
        onRetry={handleRetry}
        onSearch={handleSearch}
        onRowClick={(tcc) => navigate(`/tccs/${tcc.id}`)}
        searchPlaceholder="Buscar por título ou resumo..."
        emptyMessage={search || hasFilters ? 'Nenhum TCC encontrado com esses critérios.' : 'Nenhum TCC cadastrado.'}
        filters={
          <>
            <FilterSelect label="Status" value={status} onChange={setStatus} options={STATUS_OPTIONS} />
            <FilterSelect label="Tipo" value={tipo} onChange={setTipo} options={TIPO_OPTIONS} />
            <FilterSelect label="Semestre" value={semestre} onChange={setSemestre} options={SEMESTRE_OPTIONS} />
            {hasFilters && (
              <Button
                color="inherit"
                onClick={() => {
                  setStatus('')
                  setTipo('')
                  setSemestre('')
                }}
              >
                Limpar filtros
              </Button>
            )}
          </>
        }
      />
    </>
  )
}
