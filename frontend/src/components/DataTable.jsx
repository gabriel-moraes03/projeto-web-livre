import { useEffect, useRef, useState } from 'react'
import {
  InputAdornment,
  Stack,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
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
//
// Filtros: passe campos extras em `filters` para aparecerem ao lado da busca.
// Paginação: feita no front, 10 linhas por página (o usuário pode trocar).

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
  filters,
}) {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const searchTimer = useRef(null)

  useEffect(() => () => clearTimeout(searchTimer.current), [])

  function handleSearchChange(event) {
    const text = event.target.value
    setSearch(text)
    setPage(0)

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

  // Volta para a primeira página quando a quantidade de linhas muda (busca ou filtro)
  const [previousCount, setPreviousCount] = useState(visibleRows.length)
  if (visibleRows.length !== previousCount) {
    setPreviousCount(visibleRows.length)
    setPage(0)
  }

  const pageRows = visibleRows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)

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
            {pageRows.map((row) => (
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
        <TablePagination
          component="div"
          count={visibleRows.length}
          page={page}
          onPageChange={(event, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(Number(event.target.value))
            setPage(0)
          }}
          rowsPerPageOptions={[10, 25, 50]}
          labelRowsPerPage="Linhas por página:"
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
          getItemAriaLabel={(type) => (type === 'next' ? 'Próxima página' : 'Página anterior')}
        />
      </TableContainer>
    )
  }

  return (
    <Paper variant="outlined">
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        sx={{ p: 2, borderBottom: 1, borderColor: 'divider', alignItems: { md: 'center' } }}
      >
        <TextField
          value={search}
          onChange={handleSearchChange}
          placeholder={searchPlaceholder}
          size="small"
          sx={{ width: { xs: '100%', md: 360 } }}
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
        {filters}
      </Stack>
      {content}
    </Paper>
  )
}
