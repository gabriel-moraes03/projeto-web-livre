import { Alert, Button } from '@mui/material'

// Uso: <ErrorState message="Não foi possível carregar os alunos." onRetry={loadAlunos} />
export default function ErrorState({ message = 'Não foi possível carregar os dados.', onRetry }) {
  return (
    <Alert
      severity="error"
      sx={{ my: 2 }}
      action={
        onRetry && (
          <Button color="inherit" size="small" onClick={onRetry}>
            Tentar de novo
          </Button>
        )
      }
    >
      {message}
    </Alert>
  )
}
