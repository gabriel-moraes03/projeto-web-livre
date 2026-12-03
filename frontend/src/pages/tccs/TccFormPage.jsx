import { useEffect, useMemo, useState } from 'react'
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom'
import {
  Alert,
  Box,
  Button,
  FormHelperText,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf'
import ConfirmDialog from '../../components/ConfirmDialog'
import ErrorState from '../../components/ErrorState'
import LoadingState from '../../components/LoadingState'
import PageHeader from '../../components/PageHeader'
import { IDIOMA_OPTIONS, SEMESTRE_OPTIONS, STATUS_OPTIONS, TIPO_OPTIONS } from '../../constants/tcc'
import useLookups from '../../hooks/useLookups'
import useNotify from '../../hooks/useNotify'
import api from '../../services/api'

const INITIAL_FORM = {
  titulo: '',
  resumo: '',
  palavras_chave: '',
  tipo: '',
  idioma: '',
  status: '0',
  semestre_letivo_defesa: '',
  aluno: '',
  orientador: '',
  coorientador: '',
  presidente: '',
  primeiro_membro: '',
  segundo_membro: '',
}

const REQUIRED_FIELDS = [
  ['titulo', 'Informe o título do TCC.'],
  ['resumo', 'Informe o resumo do TCC.'],
  ['palavras_chave', 'Informe ao menos uma palavra-chave.'],
  ['tipo', 'Selecione o tipo de trabalho.'],
  ['idioma', 'Selecione o idioma.'],
  ['status', 'Selecione o status.'],
  ['aluno', 'Selecione o aluno.'],
  ['orientador', 'Selecione o orientador.'],
  ['presidente', 'Selecione o presidente da banca.'],
  ['primeiro_membro', 'Selecione o 1º membro da banca.'],
  ['segundo_membro', 'Selecione o 2º membro da banca.'],
]

const BANCA_FIELDS = ['presidente', 'primeiro_membro', 'segundo_membro']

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

function toSortedOptions(map) {
  return Object.entries(map)
    .map(([value, label]) => ({ value: String(value), label }))
    .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'))
}

function isPdfFile(file) {
  const hasPdfExtension = file.name.toLowerCase().endsWith('.pdf')
  const hasValidMime = !file.type || file.type === 'application/pdf'
  return hasPdfExtension && hasValidMime
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function parseDrfErrors(data) {
  if (!data || typeof data !== 'object') {
    return { fieldErrors: {}, generalError: null }
  }

  const fieldErrors = {}
  const general = []

  for (const [key, value] of Object.entries(data)) {
    const message = Array.isArray(value) ? value.join(' ') : String(value)
    if (key === 'non_field_errors' || key === 'detail') {
      general.push(message)
    } else {
      fieldErrors[key] = message
    }
  }

  return {
    fieldErrors,
    generalError: general.length > 0 ? general.join(' ') : null,
  }
}

export default function TccFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const notify = useNotify()
  const lookups = useLookups()

  const [form, setForm] = useState(INITIAL_FORM)
  const [selectedFile, setSelectedFile] = useState(null)
  const [existingFileUrl, setExistingFileUrl] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [generalError, setGeneralError] = useState(null)

  const [loadingTcc, setLoadingTcc] = useState(isEdit)
  const [loadError, setLoadError] = useState(null)
  const [reloadCount, setReloadCount] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const alunoOptions = useMemo(() => toSortedOptions(lookups.alunos), [lookups.alunos])
  const professorOptions = useMemo(() => toSortedOptions(lookups.professores), [lookups.professores])

  useEffect(() => {
    if (!isEdit) {
      setForm(INITIAL_FORM)
      setSelectedFile(null)
      setExistingFileUrl('')
      setFieldErrors({})
      setGeneralError(null)
      setLoadError(null)
      setLoadingTcc(false)
      return
    }

    let ignore = false
    setLoadingTcc(true)

    api
      .get(`/tccs/${id}/`)
      .then((response) => {
        if (ignore) return
        const tcc = response.data
        setForm({
          titulo: tcc.titulo || '',
          resumo: tcc.resumo || '',
          palavras_chave: tcc.palavras_chave || '',
          tipo: tcc.tipo || '',
          idioma: tcc.idioma || '',
          status: tcc.status != null ? String(tcc.status) : '0',
          semestre_letivo_defesa: tcc.semestre_letivo_defesa || '',
          aluno: tcc.aluno != null ? String(tcc.aluno) : '',
          orientador: tcc.orientador != null ? String(tcc.orientador) : '',
          coorientador: tcc.coorientador != null ? String(tcc.coorientador) : '',
          presidente: tcc.presidente != null ? String(tcc.presidente) : '',
          primeiro_membro: tcc.primeiro_membro != null ? String(tcc.primeiro_membro) : '',
          segundo_membro: tcc.segundo_membro != null ? String(tcc.segundo_membro) : '',
        })
        setExistingFileUrl(tcc.arquivo || '')
        setSelectedFile(null)
        setFieldErrors({})
        setGeneralError(null)
        setLoadError(null)
      })
      .catch((err) => {
        if (!ignore) setLoadError(err)
      })
      .finally(() => {
        if (!ignore) setLoadingTcc(false)
      })

    return () => {
      ignore = true
    }
  }, [id, isEdit, reloadCount])

  function handleChange(field) {
    return (event) => {
      const { value } = event.target
      setForm((current) => ({ ...current, [field]: value }))
      setFieldErrors((current) => {
        const next = { ...current }
        delete next[field]
        if (field === 'orientador' || field === 'coorientador') {
          delete next.coorientador
        }
        if (BANCA_FIELDS.includes(field)) {
          BANCA_FIELDS.forEach((bancaField) => delete next[bancaField])
        }
        return next
      })
    }
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file) return

    if (!isPdfFile(file)) {
      setSelectedFile(null)
      setFieldErrors((current) => ({
        ...current,
        arquivo: 'Apenas arquivos no formato .pdf são permitidos.',
      }))
      return
    }

    setSelectedFile(file)
    setFieldErrors((current) => {
      const next = { ...current }
      delete next.arquivo
      return next
    })
  }

  function validateForm() {
    const errors = {}

    for (const [field, message] of REQUIRED_FIELDS) {
      if (!String(form[field] ?? '').trim()) {
        errors[field] = message
      }
    }

    if (form.coorientador && form.orientador && form.coorientador === form.orientador) {
      errors.coorientador = 'O coorientador deve ser diferente do orientador.'
    }

    const bancaCounts = {}
    for (const field of BANCA_FIELDS) {
      const professorId = form[field]
      if (professorId) {
        bancaCounts[professorId] = (bancaCounts[professorId] || 0) + 1
      }
    }

    for (const field of BANCA_FIELDS) {
      const professorId = form[field]
      if (professorId && bancaCounts[professorId] > 1) {
        errors[field] = 'A banca não pode ter professores repetidos.'
      }
    }

    if (selectedFile && !isPdfFile(selectedFile)) {
      errors.arquivo = 'Apenas arquivos no formato .pdf são permitidos.'
    }

    return errors
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setGeneralError(null)

    const validationErrors = validateForm()
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      notify.error('Corrija os campos destacados antes de salvar.')
      return
    }

    const formData = new FormData()
    formData.append('titulo', form.titulo.trim())
    formData.append('resumo', form.resumo.trim())
    formData.append('palavras_chave', form.palavras_chave.trim())
    formData.append('tipo', form.tipo)
    formData.append('idioma', form.idioma)
    formData.append('status', form.status)
    formData.append('aluno', form.aluno)
    formData.append('orientador', form.orientador)
    formData.append('presidente', form.presidente)
    formData.append('primeiro_membro', form.primeiro_membro)
    formData.append('segundo_membro', form.segundo_membro)

    if (form.coorientador) {
      formData.append('coorientador', form.coorientador)
    }
    if (form.semestre_letivo_defesa) {
      formData.append('semestre_letivo_defesa', form.semestre_letivo_defesa)
    }

    if (selectedFile) {
      formData.append('arquivo', selectedFile)
    }

    setSubmitting(true)
    setFieldErrors({})

    try {
      const response = isEdit
        ? await api.patch(`/tccs/${id}/`, formData)
        : await api.post('/tccs/', formData)

      notify.success(isEdit ? 'TCC atualizado com sucesso.' : 'TCC cadastrado com sucesso.')
      navigate(response.data?.id ? `/tccs/${response.data.id}` : '/tccs')
    } catch (err) {
      const { fieldErrors: apiFieldErrors, generalError: apiGeneralError } = parseDrfErrors(err.response?.data)
      setFieldErrors(apiFieldErrors)
      setGeneralError(apiGeneralError)

      if (Object.keys(apiFieldErrors).length > 0) {
        notify.error('Verifique os erros de validação nos campos do formulário.')
      } else {
        notify.error(apiGeneralError || 'Não foi possível salvar o TCC.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await api.delete(`/tccs/${id}/`)
      notify.success('TCC excluído com sucesso.')
      navigate('/tccs', { replace: true })
    } catch (err) {
      notify.error(err.response?.data?.detail || 'Não foi possível excluir o TCC.')
      setDeleteDialogOpen(false)
    } finally {
      setDeleting(false)
    }
  }

  const backTo = isEdit ? `/tccs/${id}` : '/tccs'
  const backButton = (
    <Button component={RouterLink} to={backTo} color="inherit" startIcon={<ArrowBackIcon />} sx={{ ml: -1 }}>
      {isEdit ? 'Voltar para o TCC' : 'Voltar para a lista'}
    </Button>
  )

  if (loadingTcc || lookups.loading) {
    return <LoadingState />
  }

  if (loadError?.response?.status === 404) {
    return (
      <>
        <ErrorState message="TCC não encontrado." />
        <Button component={RouterLink} to="/tccs" color="inherit" startIcon={<ArrowBackIcon />} sx={{ ml: -1 }}>
          Voltar para a lista
        </Button>
      </>
    )
  }

  if (loadError || lookups.error) {
    return (
      <ErrorState
        message="Não foi possível carregar os dados do formulário."
        onRetry={() => setReloadCount((count) => count + 1)}
      />
    )
  }

  const existingFileName = existingFileUrl ? decodeURIComponent(existingFileUrl.split('/').pop()) : ''

  return (
    <>
      <Box sx={{ mb: 2 }}>{backButton}</Box>

      <PageHeader
        title={isEdit ? 'Editar TCC' : 'Novo TCC'}
        subtitle={
          isEdit
            ? 'Atualize as informações do trabalho, a composição da banca ou envie uma nova versão do PDF.'
            : 'Preencha os dados do trabalho de conclusão de curso e anexe o documento em PDF.'
        }
        actions={
          isEdit && (
            <Button
              variant="outlined"
              color="error"
              onClick={() => setDeleteDialogOpen(true)}
              disabled={submitting || deleting}
            >
              Excluir TCC
            </Button>
          )
        }
      />

      {generalError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {generalError}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit} noValidate>
        <Stack spacing={3}>
          <Section title="Dados do trabalho">
            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Título"
                  value={form.titulo}
                  onChange={handleChange('titulo')}
                  error={Boolean(fieldErrors.titulo)}
                  helperText={fieldErrors.titulo}
                  required
                  fullWidth
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Resumo"
                  value={form.resumo}
                  onChange={handleChange('resumo')}
                  error={Boolean(fieldErrors.resumo)}
                  helperText={fieldErrors.resumo}
                  multiline
                  minRows={4}
                  required
                  fullWidth
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Palavras-chave"
                  value={form.palavras_chave}
                  onChange={handleChange('palavras_chave')}
                  error={Boolean(fieldErrors.palavras_chave)}
                  helperText={fieldErrors.palavras_chave || 'Separe as palavras-chave por vírgula ou ponto e vírgula.'}
                  required
                  fullWidth
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  select
                  label="Tipo"
                  value={form.tipo}
                  onChange={handleChange('tipo')}
                  error={Boolean(fieldErrors.tipo)}
                  helperText={fieldErrors.tipo}
                  required
                  fullWidth
                >
                  {TIPO_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  select
                  label="Idioma"
                  value={form.idioma}
                  onChange={handleChange('idioma')}
                  error={Boolean(fieldErrors.idioma)}
                  helperText={fieldErrors.idioma}
                  required
                  fullWidth
                >
                  {IDIOMA_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  select
                  label="Status"
                  value={form.status}
                  onChange={handleChange('status')}
                  error={Boolean(fieldErrors.status)}
                  helperText={fieldErrors.status}
                  required
                  fullWidth
                >
                  {STATUS_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  select
                  label="Semestre de defesa"
                  value={form.semestre_letivo_defesa}
                  onChange={handleChange('semestre_letivo_defesa')}
                  error={Boolean(fieldErrors.semestre_letivo_defesa)}
                  helperText={fieldErrors.semestre_letivo_defesa || 'Opcional'}
                  fullWidth
                >
                  <MenuItem value="">Não definido</MenuItem>
                  {SEMESTRE_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
            </Grid>
          </Section>

          <Section title="Aluno e orientação">
            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  select
                  label="Aluno"
                  value={form.aluno}
                  onChange={handleChange('aluno')}
                  error={Boolean(fieldErrors.aluno)}
                  helperText={fieldErrors.aluno}
                  required
                  fullWidth
                >
                  {alunoOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  select
                  label="Orientador"
                  value={form.orientador}
                  onChange={handleChange('orientador')}
                  error={Boolean(fieldErrors.orientador)}
                  helperText={fieldErrors.orientador}
                  required
                  fullWidth
                >
                  {professorOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  select
                  label="Coorientador"
                  value={form.coorientador}
                  onChange={handleChange('coorientador')}
                  error={Boolean(fieldErrors.coorientador)}
                  helperText={fieldErrors.coorientador || 'Opcional'}
                  fullWidth
                >
                  <MenuItem value="">Nenhum</MenuItem>
                  {professorOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
            </Grid>
          </Section>

          <Section title="Banca examinadora">
            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  select
                  label="Presidente"
                  value={form.presidente}
                  onChange={handleChange('presidente')}
                  error={Boolean(fieldErrors.presidente)}
                  helperText={fieldErrors.presidente}
                  required
                  fullWidth
                >
                  {professorOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  select
                  label="1º membro"
                  value={form.primeiro_membro}
                  onChange={handleChange('primeiro_membro')}
                  error={Boolean(fieldErrors.primeiro_membro)}
                  helperText={fieldErrors.primeiro_membro}
                  required
                  fullWidth
                >
                  {professorOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  select
                  label="2º membro"
                  value={form.segundo_membro}
                  onChange={handleChange('segundo_membro')}
                  error={Boolean(fieldErrors.segundo_membro)}
                  helperText={fieldErrors.segundo_membro}
                  required
                  fullWidth
                >
                  {professorOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
            </Grid>
          </Section>

          <Section title="Arquivo PDF">
            <Stack spacing={2}>
              {isEdit && existingFileUrl && !selectedFile && (
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={2}
                    sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
                  >
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', minWidth: 0 }}>
                      <PictureAsPdfIcon color="error" />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          Arquivo atual mantido
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap display="block" title={existingFileName}>
                          {existingFileName}
                        </Typography>
                      </Box>
                    </Stack>
                    <Button
                      href={existingFileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      size="small"
                      variant="outlined"
                      endIcon={<OpenInNewIcon />}
                      sx={{ flexShrink: 0 }}
                    >
                      Abrir PDF
                    </Button>
                  </Stack>
                </Paper>
              )}

              {selectedFile && (
                <Paper variant="outlined" sx={{ p: 2, borderColor: 'primary.main' }}>
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', minWidth: 0 }}>
                      <PictureAsPdfIcon color="error" />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 500 }} noWrap title={selectedFile.name}>
                          {selectedFile.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatFileSize(selectedFile.size)} · Novo arquivo selecionado
                        </Typography>
                      </Box>
                    </Stack>
                    <IconButton
                      size="small"
                      aria-label="Remover arquivo selecionado"
                      onClick={() => setSelectedFile(null)}
                    >
                      ✕
                    </IconButton>
                  </Stack>
                </Paper>
              )}

              <Box>
                <Button component="label" variant="outlined">
                  {selectedFile
                    ? 'Trocar arquivo PDF'
                    : existingFileUrl
                      ? 'Substituir PDF atual'
                      : 'Selecionar arquivo PDF'}
                  <input type="file" accept=".pdf,application/pdf" hidden onChange={handleFileChange} />
                </Button>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                  Apenas arquivos .pdf.{isEdit ? ' Deixe sem novo envio para manter o documento atual.' : ''}
                </Typography>
                {fieldErrors.arquivo && <FormHelperText error>{fieldErrors.arquivo}</FormHelperText>}
              </Box>
            </Stack>
          </Section>

          <Stack direction="row" spacing={1.5} sx={{ justifyContent: 'flex-end' }}>
            <Button component={RouterLink} to={backTo} color="inherit" disabled={submitting}>
              Cancelar
            </Button>
            <Button type="submit" variant="contained" loading={submitting}>
              {isEdit ? 'Salvar alterações' : 'Cadastrar TCC'}
            </Button>
          </Stack>
        </Stack>
      </Box>

      <ConfirmDialog
        open={deleteDialogOpen}
        title="Excluir TCC?"
        message={`Tem certeza que deseja excluir "${form.titulo || 'este TCC'}"? Essa ação não pode ser desfeita.`}
        confirmLabel="Excluir"
        confirmColor="error"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </>
  )
}