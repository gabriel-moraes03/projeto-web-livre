import { alpha, createTheme } from '@mui/material/styles'
import { STATUS_COLORS } from './statusColors'

// Tons terrosos usados no tema
const COFFEE = '#6B4A32'
const DARK_BROWN = '#4A3325'
const CREAM = '#F6F0E6'
const PAPER = '#FFFDF9'
const SAND = '#E3D8C8'
const TEXT = '#2E241C'

// Sombra suave e "quente" para cards e barra
const SOFT_SHADOW = `0 1px 2px ${alpha(DARK_BROWN, 0.06)}, 0 6px 20px ${alpha(DARK_BROWN, 0.06)}`

const theme = createTheme({
  palette: {
    primary: { main: COFFEE, dark: DARK_BROWN, light: '#8C6A50' },
    secondary: { main: '#95600F' }, // ocre
    success: { main: STATUS_COLORS[2] },
    error: { main: STATUS_COLORS[3] },
    info: { main: STATUS_COLORS[1] },
    warning: { main: '#95600F' },
    background: { default: CREAM, paper: PAPER },
    text: { primary: TEXT, secondary: '#6A5B4E' },
    divider: SAND,
  },
  shape: { borderRadius: 10 },
  spacing: 8,
  typography: {
    fontFamily: 'Roboto, "Helvetica Neue", Arial, sans-serif',
    h4: { fontSize: '1.875rem', fontWeight: 700, letterSpacing: '-0.02em' },
    h5: { fontWeight: 700, letterSpacing: '-0.01em' },
    h6: { fontSize: '1.0625rem', fontWeight: 600 },
    subtitle1: { fontWeight: 500 },
    button: { textTransform: 'none', fontWeight: 600 },
    overline: { fontWeight: 700, letterSpacing: '0.08em', lineHeight: 1.6 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          // Brilho quente bem sutil no topo da página
          backgroundImage: `radial-gradient(1200px 480px at 50% -160px, ${alpha('#C9A57D', 0.35)}, transparent 70%)`,
          backgroundRepeat: 'no-repeat',
          backgroundAttachment: 'fixed',
        },
      },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        // Efeito de vidro: translúcida com desfoque do conteúdo que passa por trás
        root: {
          backgroundColor: alpha(DARK_BROWN, 0.95),
          backdropFilter: 'blur(12px)',
        },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        outlined: {
          borderColor: alpha(SAND, 0.8),
          borderRadius: 14,
          boxShadow: SOFT_SHADOW,
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 10, paddingInline: 16 },
        containedPrimary: {
          backgroundImage: `linear-gradient(180deg, #7A5740 0%, ${COFFEE} 100%)`,
          boxShadow: `0 2px 8px ${alpha(COFFEE, 0.3)}`,
          '&:hover': { backgroundImage: `linear-gradient(180deg, ${COFFEE} 0%, ${DARK_BROWN} 100%)` },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: PAPER,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: SAND },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#C9B79F' },
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: theme.shape.borderRadius,
          margin: theme.spacing(0.25, 1),
          '&.Mui-selected': {
            backgroundColor: '#EFE3D3',
            color: DARK_BROWN,
            fontWeight: 600,
            '& .MuiListItemIcon-root': { color: COFFEE },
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
        root: { borderColor: alpha(SAND, 0.7) },
        head: ({ theme }) => ({
          fontSize: '0.75rem',
          fontWeight: 700,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: theme.palette.text.secondary,
          backgroundColor: '#F7F0E6',
        }),
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: 'background-color 120ms',
          '&.MuiTableRow-hover:hover': { backgroundColor: '#FAF4EB' },
        },
      },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 600 } },
    },
    MuiTooltip: {
      styleOverrides: { tooltip: { backgroundColor: DARK_BROWN, fontSize: '0.75rem' } },
    },
  },
})

export default theme
