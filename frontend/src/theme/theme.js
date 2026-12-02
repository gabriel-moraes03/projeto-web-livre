import { createTheme } from '@mui/material/styles'
import { STATUS_COLORS } from './statusColors'

const theme = createTheme({
  palette: {
    primary: { main: '#6B4A32', dark: '#4A3325', light: '#8C6A50' }, // café
    secondary: { main: '#95600F' }, // ocre
    success: { main: STATUS_COLORS[2] },
    error: { main: STATUS_COLORS[3] },
    info: { main: STATUS_COLORS[1] },
    warning: { main: '#95600F' },
    background: { default: '#F6F0E6', paper: '#FFFDF9' }, // creme
    text: { primary: '#2E241C', secondary: '#6A5B4E' },
    divider: '#E3D8C8',
  },
  shape: { borderRadius: 8 },
  spacing: 8,
  typography: {
    fontFamily: 'Roboto, "Helvetica Neue", Arial, sans-serif',
    h4: { fontSize: '1.75rem', fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiAppBar: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { backgroundColor: '#4A3325' } },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: { outlined: { borderColor: '#E3D8C8' } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: theme.shape.borderRadius,
          margin: theme.spacing(0.25, 1),
          '&.Mui-selected': {
            backgroundColor: '#EFE3D3',
            color: theme.palette.primary.dark,
            fontWeight: 600,
            '& .MuiListItemIcon-root': { color: theme.palette.primary.main },
          },
          '&.Mui-selected:hover': { backgroundColor: '#E8D9C5' },
        }),
      },
    },
    MuiListItemIcon: {
      styleOverrides: { root: { minWidth: 40 } },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: '#E3D8C8' },
        head: ({ theme }) => ({
          fontWeight: 600,
          color: theme.palette.text.secondary,
          backgroundColor: '#F3EBDF',
        }),
      },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 600 } },
    },
  },
})

export default theme
