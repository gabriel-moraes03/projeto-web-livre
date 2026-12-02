import { useEffect, useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { Box, Button, Chip, Divider, Grid, Paper, Stack, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined'
import EditIcon from '@mui/icons-material/Edit'
import EventOutlinedIcon from '@mui/icons-material/EventOutlined'
import HistoryEduIcon from '@mui/icons-material/HistoryEdu'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf'
import TranslateIcon from '@mui/icons-material/Translate'
import ErrorState from '../../components/ErrorState'
import LoadingState from '../../components/LoadingState'
import PersonAvatar from '../../components/PersonAvatar'
import StatusSelect from '../../components/StatusSelect'
import useLookups from '../../hooks/useLookups'
import api from '../../services/api'
import { STATUS_COLORS } from '../../theme/statusColors'

function Section({ title, children }) {
  return (
    <Paper variant="outlined" sx={{ p: 3 }}>
      <Typography variant="overline" color="text.secondary" component="h2" sx={{ display: 'block', mb: 2 }}>
        {title}
      </Typography>
      {children}
    </Paper>
  )
}

// Pessoa com avatar, nome e uma linha de descrição (papel, curso, departamento...)
function Person({ name, description, role }) {
  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', minWidth: 0 }}>
      <PersonAvatar name={name} size={40} />
      <Box sx={{ minWidth: 0 }}>
        {role && (
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block' }}>
            {role}
          </Typography>
        )}
        <Typography sx={{ fontWeight: 500 }} noWrap>
          {name || '—'}
        </Typography>
        {description && (
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        )}
      </Box>
    </Stack>
  )
}

export default function TccDetailPage() {
  const { id } = useParams()
  const lookups = useLookups()

  const [tcc, setTcc] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let ignore = false

    api
      .get(`/tccs/${id}/`)
      .then((response) => {
        if (ignore) return
        setTcc(response.data)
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
  }, [id, reloadCount])

  const backButton = (
    <Button component={RouterLink} to="/tccs" color="inherit" startIcon={<ArrowBackIcon />} sx={{ ml: -1 }}>
      Voltar para a lista
    </Button>
  )

  if (loading || lookups.loading) {
    return <LoadingState />
  }

  if (error?.response?.status === 404) {
    return (
      <>
        <ErrorState message="TCC não encontrado." />
        {backButton}
      </>
    )
  }

  if (error || lookups.error) {
    return (
      <ErrorState
        message="Não foi possível carregar o TCC."
        onRetry={() => {
          setLoading(true)
          setReloadCount((count) => count + 1)
        }}
      />
    )
  }

  const professorName = (professorId) => lookups.professores[professorId]
  const professorDepartment = (professorId) => lookups.departamentoDoProfessor[professorId]

  const keywords = tcc.palavras_chave
    .split(/[,;]/)
    .map((word) => word.trim())
    .filter(Boolean)

  const fileName = tcc.arquivo ? decodeURIComponent(tcc.arquivo.split('/').pop()) : ''

  return (
    <>
      <Box sx={{ mb: 2 }}>{backButton}</Box>

      {/* Cabeçalho em destaque */}
      <Paper
        variant="outlined"
        sx={{
          position: 'relative',
          overflow: 'hidden',
          p: { xs: 3, md: 4 },
          mb: 3,
          background: 'linear-gradient(135deg, #FFFDF9 0%, #F3E7D6 100%)',
          borderLeft: `4px solid ${STATUS_COLORS[tcc.status]}`,
        }}
      >
        {/* Ícone decorativo ao fundo */}
        <HistoryEduIcon
          aria-hidden
          sx={{ position: 'absolute', right: -24, bottom: -36, fontSize: 220, color: alpha('#6B4A32', 0.06) }}
        />

        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={3}
          sx={{ position: 'relative', justifyContent: 'space-between', alignItems: { md: 'flex-start' } }}
        >
          <Box sx={{ maxWidth: 900 }}>
            <Typography variant="overline" color="text.secondary">
              Trabalho de Conclusão de Curso
            </Typography>
            <Typography variant="h4" component="h1" sx={{ mt: 0.5, mb: 2, lineHeight: 1.25 }}>
              {tcc.titulo}
            </Typography>
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
              <Chip icon={<CategoryOutlinedIcon />} label={tcc.tipo_display} variant="outlined" />
              <Chip icon={<TranslateIcon />} label={tcc.idioma_display} variant="outlined" />
              <Chip
                icon={<EventOutlinedIcon />}
                label={tcc.semestre_letivo_defesa ? `Defesa em ${tcc.semestre_letivo_defesa}` : 'Defesa não definida'}
                variant="outlined"
              />
            </Stack>
          </Box>

          <Stack spacing={1.5} sx={{ alignItems: { md: 'flex-end' }, flexShrink: 0 }}>
            <Button
              component={RouterLink}
              to={`/tccs/${tcc.id}/editar`}
              variant="contained"
              startIcon={<EditIcon />}
            >
              Editar TCC
            </Button>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Status:
              </Typography>
              <StatusSelect tcc={tcc} onChange={setTcc} />
            </Stack>
          </Stack>
        </Stack>
      </Paper>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={3}>
            <Section title="Resumo">
              <Typography sx={{ whiteSpace: 'pre-line', lineHeight: 1.8 }}>{tcc.resumo}</Typography>
              {keywords.length > 0 && (
                <>
                  <Divider sx={{ my: 2.5 }} />
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 1 }}>
                    Palavras-chave
                  </Typography>
                  <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                    {keywords.map((word) => (
                      <Chip key={word} label={word} size="small" sx={{ bgcolor: '#EFE3D3', color: 'primary.dark' }} />
                    ))}
                  </Stack>
                </>
              )}
            </Section>

            <Section title="Banca examinadora">
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Person
                    role="Presidente"
                    name={professorName(tcc.presidente)}
                    description={professorDepartment(tcc.presidente)}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Person
                    role="1º membro"
                    name={professorName(tcc.primeiro_membro)}
                    description={professorDepartment(tcc.primeiro_membro)}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Person
                    role="2º membro"
                    name={professorName(tcc.segundo_membro)}
                    description={professorDepartment(tcc.segundo_membro)}
                  />
                </Grid>
              </Grid>
            </Section>
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Stack spacing={3}>
            <Section title="Aluno e orientação">
              <Stack spacing={2.5}>
                <Person role="Aluno" name={lookups.alunos[tcc.aluno]} description={lookups.cursoDoAluno[tcc.aluno]} />
                <Person
                  role="Orientador"
                  name={professorName(tcc.orientador)}
                  description={professorDepartment(tcc.orientador)}
                />
                {tcc.coorientador ? (
                  <Person
                    role="Coorientador"
                    name={professorName(tcc.coorientador)}
                    description={professorDepartment(tcc.coorientador)}
                  />
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Sem coorientador.
                  </Typography>
                )}
              </Stack>
            </Section>

            <Section title="Arquivo">
              {tcc.arquivo ? (
                <Stack spacing={2}>
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', minWidth: 0 }}>
                    <Box
                      sx={{
                        display: 'grid',
                        placeItems: 'center',
                        width: 48,
                        height: 48,
                        flexShrink: 0,
                        borderRadius: '12px',
                        color: 'error.main',
                        bgcolor: alpha(STATUS_COLORS[3], 0.1),
                      }}
                    >
                      <PictureAsPdfIcon />
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontWeight: 500 }}>Documento do TCC</Typography>
                      <Typography variant="body2" color="text.secondary" noWrap title={fileName}>
                        {fileName}
                      </Typography>
                    </Box>
                  </Stack>
                  <Button
                    href={tcc.arquivo}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outlined"
                    endIcon={<OpenInNewIcon />}
                    fullWidth
                  >
                    Abrir PDF
                  </Button>
                </Stack>
              ) : (
                <Box
                  sx={{
                    p: 2.5,
                    textAlign: 'center',
                    border: '1.5px dashed',
                    borderColor: 'divider',
                    borderRadius: '12px',
                  }}
                >
                  <PictureAsPdfIcon sx={{ color: 'text.disabled', mb: 0.5 }} />
                  <Typography variant="body2" color="text.secondary">
                    Nenhum PDF enviado ainda.
                  </Typography>
                  <Button component={RouterLink} to={`/tccs/${tcc.id}/editar`} size="small" sx={{ mt: 1 }}>
                    Enviar pelo formulário
                  </Button>
                </Box>
              )}
            </Section>
          </Stack>
        </Grid>
      </Grid>
    </>
  )
}
