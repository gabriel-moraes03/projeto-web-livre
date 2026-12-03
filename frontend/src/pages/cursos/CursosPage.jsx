import { useEffect, useState } from 'react'
import DataTable from '../../components/DataTable'
import PageHeader from '../../components/PageHeader'
import api from '../../services/api'

export default function CursosPage() {
  const [cursos, setCursos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let ignore = false

    api.get('/cursos/')
      .then((response) => {
        if (ignore) return

        setCursos(response.data)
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
    { field: 'sigla', label: 'Sigla' },
    { field: 'codigo', label: 'Código' },
  ]

  return (
    <>
      <PageHeader title="Cursos" />
      <DataTable
        columns={columns}
        rows={cursos}
        loading={loading}
        error={error}
        onRetry={handleRetry}
        searchPlaceholder="Buscar curso por nome, sigla ou código..."
        emptyMessage="Nenhum curso encontrado."
      />
    </>
  )
}
