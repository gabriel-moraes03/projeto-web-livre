import { Box, Stack, Typography } from '@mui/material'

// Uso: <PageHeader title="TCCs" actions={<Button>Novo TCC</Button>} />
export default function PageHeader({ title, actions }) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      sx={{ mb: 3, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' } }}
    >
      <Typography variant="h4" component="h1">
        {title}
      </Typography>
      {actions && <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>{actions}</Box>}
    </Stack>
  )
}
