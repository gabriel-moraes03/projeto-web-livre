import { useEffect, useState } from 'react'
import DataTable from '../../components/DataTable'
import PageHeader from '../../components/PageHeader'
import api from '../../services/api'

export default function UnidadesAcademicasPage() {
  const [unidades, setUnidades] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let ignore = false

    api.get('/unidades-academicas/')
      .then((response) => {
        if (ignore) return

        setUnidades(response.data)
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
  ]

  return (
    <>
      <PageHeader title="Unidades Acadêmicas" />
      <DataTable
        columns={columns}
        rows={unidades}
        loading={loading}
        error={error}
        onRetry={handleRetry}
        searchPlaceholder="Buscar unidade acadêmica por nome ou sigla..."
        emptyMessage="Nenhuma unidade acadêmica encontrada."
      />
    </>
  )
}
