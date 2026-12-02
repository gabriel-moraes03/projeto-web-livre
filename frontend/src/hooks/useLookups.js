import { useEffect, useState } from 'react'
import api from '../services/api'

function toNameMap(items) {
  return Object.fromEntries(items.map((item) => [item.id, item.nome]))
}

// Mapas ID → nome. Ex.: const { alunos } = useLookups(); alunos[tcc.aluno]
export default function useLookups() {
  const [lookups, setLookups] = useState({
    alunos: {},
    professores: {},
    cursos: {},
    departamentos: {},
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function loadLookups() {
      try {
        const [alunos, professores, cursos, departamentos] = await Promise.all([
          api.get('/alunos/'),
          api.get('/professores/'),
          api.get('/cursos/'),
          api.get('/departamentos/'),
        ])

        setLookups({
          alunos: toNameMap(alunos.data),
          professores: toNameMap(professores.data),
          cursos: toNameMap(cursos.data),
          departamentos: toNameMap(departamentos.data),
        })
      } catch (err) {
        setError(err)
      } finally {
        setLoading(false)
      }
    }

    loadLookups()
  }, [])

  return { ...lookups, loading, error }
}
