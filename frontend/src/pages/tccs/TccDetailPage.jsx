import { useEffect, useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { Box, Button, Chip, Divider, Grid, Paper, Stack, Typography } from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import EditIcon from '@mui/icons-material/Edit'
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf'
import ErrorState from '../../components/ErrorState'
import LoadingState from '../../components/LoadingState'
import PageHeader from '../../components/PageHeader'
import StatusSelect from '../../components/StatusSelect'
import useLookups from '../../hooks/useLookups'
import api from '../../services/api'

// Um campo do detalhe: rótulo pequeno em cima e valor embaixo
function Field({ label, children }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase' }}>
        {label}
      </Typography>
      <Box sx={{ mt: 0.5 }}>{children}</Box>
    </Box>
  )
}

function Section({ title, children }) {
  return (
    <Paper variant="outlined" sx={{ p: 3 }}>
      <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
        {title}
      </Typography>
      {children}
    </Paper>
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
    <Button component={RouterLink} to="/tccs" color="inherit" startIcon={<ArrowBackIcon />}>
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

  const professor = (professorId) => lookups.professores[professorId] || '—'
  const keywords = tcc.palavras_chave
    .split(/[,;]/)
    .map((word) => word.trim())
    .filter(Boolean)

  return (
    <>
      <Box sx={{ mb: 1 }}>{backButton}</Box>

      <PageHeader
        title={tcc.titulo}
        actions={
          <Button component={RouterLink} to={`/tccs/${tcc.id}/editar`} variant="contained" startIcon={<EditIcon />}>
            Editar
          </Button>
        }
      />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={3}>
            <Section title="Resumo">
              <Typography sx={{ whiteSpace: 'pre-line', lineHeight: 1.7 }}>{tcc.resumo}</Typography>
              {keywords.length > 0 && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Field label="Palavras-chave">
                    <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
                      {keywords.map((word) => (
                        <Chip key={word} label={word} size="small" variant="outlined" />
                      ))}
                    </Stack>
                  </Field>
                </>
              )}
            </Section>

            <Section title="Banca examinadora">
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Field label="Presidente">{professor(tcc.presidente)}</Field>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Field label="Coorientador">
                    {tcc.coorientador ? professor(tcc.coorientador) : 'Sem coorientador'}
                  </Field>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Field label="1º membro">{professor(tcc.primeiro_membro)}</Field>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Field label="2º membro">{professor(tcc.segundo_membro)}</Field>
                </Grid>
              </Grid>
            </Section>
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Stack spacing={3}>
            <Section title="Informações">
              <Stack spacing={2}>
                <Field label="Status">
                  <StatusSelect tcc={tcc} onChange={setTcc} />
                </Field>
                <Field label="Aluno">{lookups.alunos[tcc.aluno] || '—'}</Field>
                <Field label="Orientador">{professor(tcc.orientador)}</Field>
                <Field label="Tipo">{tcc.tipo_display}</Field>
                <Field label="Idioma">{tcc.idioma_display}</Field>
                <Field label="Semestre de defesa">{tcc.semestre_letivo_defesa || 'Não definido'}</Field>
              </Stack>
            </Section>

            <Section title="Arquivo">
              {tcc.arquivo ? (
                <Button
                  href={tcc.arquivo}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outlined"
                  startIcon={<PictureAsPdfIcon />}
                  fullWidth
                >
                  Abrir PDF
                </Button>
              ) : (
                <Typography color="text.secondary">Nenhum PDF enviado.</Typography>
              )}
            </Section>
          </Stack>
        </Grid>
      </Grid>
    </>
  )
}
