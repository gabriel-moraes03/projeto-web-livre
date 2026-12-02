import { useEffect, useRef, useState } from 'react'
import {
  InputAdornment,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Toolbar,
} from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import EmptyState from './EmptyState'
import ErrorState from './ErrorState'
import LoadingState from './LoadingState'

// Uso:
// const columns = [
//   { field: 'nome', label: 'Nome' },
//   { field: 'curso', label: 'Curso', getValue: (aluno) => cursos[aluno.curso] },
//   { field: 'acoes', label: '', render: (aluno) => <Button>Ver</Button>, align: 'right' },
// ]
// <DataTable columns={columns} rows={alunos} loading={loading} error={error} onRetry={load} />
//
// Colunas:
// - getValue(row): texto exibido e usado na busca (padrão: row[field])
// - render(row): conteúdo personalizado da célula (ex.: botões, chips)
//
// Busca:
// - sem onSearch, filtra no front pelo texto das colunas;
// - com onSearch(texto), chama a função (com atraso de 400 ms) para buscar no servidor.

function normalize(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
}

function getCellValue(column, row) {
  return column.getValue ? column.getValue(row) : row[column.field]
}

export default function DataTable({
  columns,
  rows,
  loading = false,
  error = null,
  onRetry,
  onSearch,
  onRowClick,
  searchPlaceholder = 'Buscar...',
  emptyMessage = 'Nenhum registro encontrado.',
}) {
  const [search, setSearch] = useState('')
  const searchTimer = useRef(null)

  useEffect(() => () => clearTimeout(searchTimer.current), [])

  function handleSearchChange(event) {
    const text = event.target.value
    setSearch(text)

    if (onSearch) {
      clearTimeout(searchTimer.current)
      searchTimer.current = setTimeout(() => onSearch(text), 400)
    }
  }

  const visibleRows =
    onSearch || !search
      ? rows
      : rows.filter((row) =>
          columns.some((column) => normalize(getCellValue(column, row)).includes(normalize(search))),
        )

  let content
  if (error) {
    content = <ErrorState onRetry={onRetry} />
  } else if (loading) {
    content = <LoadingState />
  } else if (visibleRows.length === 0) {
    content = <EmptyState message={emptyMessage} />
  } else {
    content = (
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell key={column.field} align={column.align}>
                  {column.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {visibleRows.map((row) => (
              <TableRow
                key={row.id}
                hover
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                sx={onRowClick ? { cursor: 'pointer' } : undefined}
              >
                {columns.map((column) => (
                  <TableCell key={column.field} align={column.align}>
                    {column.render ? column.render(row) : getCellValue(column, row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    )
  }

  return (
    <Paper variant="outlined">
      <Toolbar sx={{ py: 2, borderBottom: 1, borderColor: 'divider' }}>
        <TextField
          value={search}
          onChange={handleSearchChange}
          placeholder={searchPlaceholder}
          size="small"
          sx={{ width: { xs: '100%', sm: 360 } }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            },
          }}
        />
      </Toolbar>
      {content}
    </Paper>
  )
}
