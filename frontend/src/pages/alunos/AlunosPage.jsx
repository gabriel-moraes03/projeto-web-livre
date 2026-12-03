import { useEffect, useState } from 'react'
import DataTable from '../../components/DataTable'
import PageHeader from '../../components/PageHeader'
import api from '../../services/api'

export default function AlunosPage() {
  const [alunos, setAlunos] = useState([])
  const [cursos, setCursos] = useState({})
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let ignore = false
    const params = search ? { search } : {}

    Promise.all([
      api.get('/alunos/', { params }),
      api.get('/cursos/'),
    ])
      .then(([alunosResponse, cursosResponse]) => {
        if (ignore) return

        setAlunos(alunosResponse.data)
        setCursos(
          Object.fromEntries(
            cursosResponse.data.map((curso) => [curso.id, curso.nome]),
          ),
        )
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

  function handleSearch(value) {
    const nextSearch = value.trim()
    if (nextSearch === search) return

    setLoading(true)
    setError(null)
    setSearch(nextSearch)
  }

  function handleRetry() {
    setLoading(true)
    setError(null)
    setReloadCount((count) => count + 1)
  }

  const columns = [
    { field: 'nome', label: 'Nome' },
    { field: 'matricula', label: 'Matrícula' },
    {
      field: 'curso',
      label: 'Curso',
      getValue: (aluno) => cursos[aluno.curso] ?? '—',
    },
  ]

  return (
    <>
      <PageHeader title="Alunos" />
      <DataTable
        columns={columns}
        rows={alunos}
        loading={loading}
        error={error}
        onRetry={handleRetry}
        onSearch={handleSearch}
        searchPlaceholder="Buscar por nome ou matrícula..."
        emptyMessage="Nenhum aluno encontrado."
      />
    </>
  )
}
