	import { useEffect, useState } from 'react'
import DataTable from '../../components/DataTable'
import PageHeader from '../../components/PageHeader'
import api from '../../services/api'

export default function ProfessoresPage() {
  const [professores, setProfessores] = useState([])
  const [departamentos, setDepartamentos] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let ignore = false

    Promise.all([
      api.get('/professores/'),
      api.get('/departamentos/'),
    ])
      .then(([professoresResponse, departamentosResponse]) => {
        if (ignore) return

        setProfessores(professoresResponse.data)
        setDepartamentos(
          Object.fromEntries(
            departamentosResponse.data.map((departamento) => [
              departamento.id,
              departamento.nome,
            ]),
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
    setError(null)
    setReloadCount((count) => count + 1)
  }

  const columns = [
    { field: 'nome', label: 'Nome' },
    {
      field: 'departamento',
      label: 'Departamento',
      getValue: (professor) => departamentos[professor.departamento] ?? '—',
    },
  ]

  return (
    <>
      <PageHeader title="Professores" />
      <DataTable
        columns={columns}
        rows={professores}
        loading={loading}
        error={error}
        onRetry={handleRetry}
        emptyMessage="Nenhum professor encontrado."
      />
    </>
  )
}
