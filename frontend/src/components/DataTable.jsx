import { useEffect, useRef, useState } from 'react'
import {
  Box,
  InputAdornment,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
  useMediaQuery,
} from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import EmptyState from './EmptyState'
import ErrorState from './ErrorState'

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
// No celular, cada linha vira um cartão: a 1ª coluna é o título e as outras ficam abaixo.

function normalize(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // remove acentos
    .toLowerCase()
}

function getCellValue(column, row) {
  return column.getValue ? column.getValue(row) : row[column.field]
}

function renderCell(column, row) {
  return column.render ? column.render(row) : getCellValue(column, row)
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
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down('md'))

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

  const pagination = (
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
      labelRowsPerPage={isMobile ? 'Por página:' : 'Linhas por página:'}
      labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
      getItemAriaLabel={(type) => (type === 'next' ? 'Próxima página' : 'Página anterior')}
      sx={{ borderTop: 1, borderColor: 'divider' }}
    />
  )

  let content
  if (error) {
    content = (
      <Box sx={{ px: 2 }}>
        <ErrorState onRetry={onRetry} />
      </Box>
    )
  } else if (loading) {
    // Esqueleto animado no lugar das linhas enquanto carrega
    content = (
      <Stack spacing={1.5} sx={{ p: 2 }}>
        {[1, 2, 3, 4, 5].map((item) => (
          <Skeleton key={item} variant="rounded" height={isMobile ? 120 : 44} />
        ))}
      </Stack>
    )
  } else if (visibleRows.length === 0) {
    content = <EmptyState message={emptyMessage} />
  } else if (isMobile) {
    const [titleColumn, ...otherColumns] = columns
    content = (
      <>
        <Stack spacing={1.5} sx={{ p: 2 }}>
          {pageRows.map((row) => (
            <Paper
              key={row.id}
              variant="outlined"
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              sx={{ p: 2, boxShadow: 'none', cursor: onRowClick ? 'pointer' : 'default' }}
            >
              <Box sx={{ mb: 1.5 }}>{renderCell(titleColumn, row)}</Box>
              <Box
                sx={{ display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 2, rowGap: 1, alignItems: 'center' }}
              >
                {otherColumns.map((column) => [
                  <Typography key={column.field + '-label'} variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    {column.label}
                  </Typography>,
                  <Box key={column.field}>{renderCell(column, row)}</Box>,
                ])}
              </Box>
            </Paper>
          ))}
        </Stack>
        {pagination}
      </>
    )
  } else {
    content = (
      <>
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
                      {renderCell(column, row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        {pagination}
      </>
    )
  }

  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={1.5}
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
                  <SearchIcon sx={{ color: 'text.secondary' }} />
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
