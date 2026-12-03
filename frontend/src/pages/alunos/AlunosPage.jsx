import { useEffect, useState } from 'react'
import DataTable from '../../components/DataTable'
import PageHeader from '../../components/PageHeader'
import api from '../../services/api'

export default function AlunosPage() {
  const [alunos, setAlunos] = useState([])
  const [cursos, setCursos] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let ignore = false

    Promise.all([api.get('/alunos/'), api.get('/cursos/')])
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
  }, [reloadCount])

  function handleRetry() {
    setLoading(true)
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
        emptyMessage="Nenhum aluno encontrado."
      />
    </>
  )
}
