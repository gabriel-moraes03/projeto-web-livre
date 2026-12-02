import { useEffect, useState } from 'react'
import api from '../services/api'

function toNameMap(items) {
  return Object.fromEntries(items.map((item) => [item.id, item.nome]))
}

// Mapas ID → nome. Ex.: const { alunos } = useLookups(); alunos[tcc.aluno]
// Também traz:
// - cursoDoAluno: ID do aluno → nome do curso
// - departamentoDoProfessor: ID do professor → nome do departamento
export default function useLookups() {
  const [lookups, setLookups] = useState({
    alunos: {},
    professores: {},
    cursos: {},
    departamentos: {},
    cursoDoAluno: {},
    departamentoDoProfessor: {},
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

        const cursosMap = toNameMap(cursos.data)
        const departamentosMap = toNameMap(departamentos.data)

        setLookups({
          alunos: toNameMap(alunos.data),
          professores: toNameMap(professores.data),
          cursos: cursosMap,
          departamentos: departamentosMap,
          cursoDoAluno: Object.fromEntries(alunos.data.map((aluno) => [aluno.id, cursosMap[aluno.curso]])),
          departamentoDoProfessor: Object.fromEntries(
            professores.data.map((professor) => [professor.id, departamentosMap[professor.departamento]]),
          ),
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
