import { useEffect, useState } from 'react'
import DataTable from '../../components/DataTable'
import PageHeader from '../../components/PageHeader'
import api from '../../services/api'

export default function DepartamentosPage() {
  const [departamentos, setDepartamentos] = useState([])
  const [unidades, setUnidades] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let ignore = false

    Promise.all([
      api.get('/departamentos/'),
      api.get('/unidades-academicas/'),
    ])
      .then(([departamentosResponse, unidadesResponse]) => {
        if (ignore) return

        setDepartamentos(departamentosResponse.data)
        setUnidades(
          Object.fromEntries(
            unidadesResponse.data.map((unidade) => [
              unidade.id,
              unidade.nome,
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
    { field: 'sigla', label: 'Sigla' },
    {
      field: 'unidade_academica',
      label: 'Unidade acadêmica',
      getValue: (departamento) =>
        unidades[departamento.unidade_academica] ?? '—',
    },
  ]

  return (
    <>
      <PageHeader title="Departamentos" />
      <DataTable
        columns={columns}
        rows={departamentos}
        loading={loading}
        error={error}
        onRetry={handleRetry}
        searchPlaceholder="Buscar departamento ou unidade acadêmica..."
        emptyMessage="Nenhum departamento encontrado."
      />
    </>
  )
}
