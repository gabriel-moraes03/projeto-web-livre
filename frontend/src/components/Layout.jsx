import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  AppBar,
  Box,
  Button,
  Container,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
} from '@mui/material'
import AccountBalanceIcon from '@mui/icons-material/AccountBalance'
import ApartmentIcon from '@mui/icons-material/Apartment'
import ArticleIcon from '@mui/icons-material/Article'
import DashboardIcon from '@mui/icons-material/Dashboard'
import HistoryEduIcon from '@mui/icons-material/HistoryEdu'
import MenuIcon from '@mui/icons-material/Menu'
import MenuBookIcon from '@mui/icons-material/MenuBook'
import PeopleIcon from '@mui/icons-material/People'
import SchoolIcon from '@mui/icons-material/School'

// A partir desta largura (1200px) o menu fica dentro da barra e a barra flutua.
// Abaixo dela, o menu abre pelo botão ☰ em uma gaveta lateral.
const DESKTOP = 'lg'

// Espaço entre a barra flutuante e as bordas da tela
const FLOAT_GAP = 1.5

// Largura máxima do conteúdo (e da barra, para ficarem alinhados em telas largas)
const MAX_WIDTH = 1440

const MENU_ITEMS = [
  { label: 'TCCs', path: '/tccs', icon: <ArticleIcon /> },
  { label: 'Alunos', path: '/alunos', icon: <SchoolIcon /> },
  { label: 'Professores', path: '/professores', icon: <PeopleIcon /> },
  { label: 'Cursos', path: '/cursos', icon: <MenuBookIcon /> },
  { label: 'Departamentos', path: '/departamentos', icon: <ApartmentIcon /> },
  { label: 'Unidades Acadêmicas', path: '/unidades-academicas', icon: <AccountBalanceIcon /> },
  { label: 'Dashboard', path: '/dashboard', icon: <DashboardIcon /> },
]

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()

  return (
    <Box>
      <AppBar
        position="fixed"
        sx={(theme) => ({
          [theme.breakpoints.up(DESKTOP)]: {
            top: theme.spacing(FLOAT_GAP),
            left: 0,
            right: 0,
            mx: 'auto',
            width: `calc(100% - ${theme.spacing(FLOAT_GAP * 2)})`,
            maxWidth: MAX_WIDTH,
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            boxShadow: '0 10px 30px rgba(74, 51, 37, 0.22)',
          },
        })}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            aria-label="Abrir menu"
            onClick={() => setMobileOpen(true)}
            sx={{ mr: 2, display: { [DESKTOP]: 'none' } }}
          >
            <MenuIcon />
          </IconButton>

          <Box
            component={Link}
            to="/tccs"
            sx={{ display: 'flex', alignItems: 'center', color: 'inherit', textDecoration: 'none', mr: 3 }}
          >
            <Box
              sx={{
                display: 'grid',
                placeItems: 'center',
                width: 36,
                height: 36,
                mr: 1.5,
                borderRadius: '10px',
                bgcolor: 'rgba(255, 255, 255, 0.12)',
              }}
            >
              <HistoryEduIcon fontSize="small" />
            </Box>
            <Typography variant="h6" component="div" noWrap sx={{ letterSpacing: '-0.01em' }}>
              Gestão de TCCs
            </Typography>
          </Box>

          {/* Desktop: botões de navegação dentro da barra */}
          <Box component="nav" sx={{ display: { xs: 'none', [DESKTOP]: 'flex' }, gap: 0.5, ml: 'auto' }}>
            {MENU_ITEMS.map((item) => (
              <Button
                key={item.path}
                component={NavLink}
                to={item.path}
                color="inherit"
                startIcon={item.icon}
                sx={{
                  px: 1.5,
                  borderRadius: 999,
                  whiteSpace: 'nowrap',
                  color: 'rgba(255, 255, 255, 0.78)',
                  '& .MuiButton-startIcon svg': { fontSize: 18 },
                  '&:hover': { color: '#fff', bgcolor: 'rgba(255, 255, 255, 0.08)' },
                  '&.active': {
                    color: '#fff',
                    bgcolor: 'rgba(255, 255, 255, 0.16)',
                    boxShadow: 'inset 0 0 0 1px rgba(255, 255, 255, 0.12)',
                  },
                }}
              >
                {item.label}
              </Button>
            ))}
          </Box>
        </Toolbar>
      </AppBar>

      {/* Celular e tablet: menu que abre por cima da página */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{ display: { [DESKTOP]: 'none' }, '& .MuiDrawer-paper': { width: 260 } }}
      >
        <Toolbar>
          <HistoryEduIcon color="primary" sx={{ mr: 1.5 }} />
          <Typography variant="h6" component="div" color="primary.dark" noWrap>
            Gestão de TCCs
          </Typography>
        </Toolbar>
        <List component="nav">
          {MENU_ITEMS.map((item) => (
            <ListItem key={item.path} disablePadding>
              <ListItemButton
                component={Link}
                to={item.path}
                selected={pathname.startsWith(item.path)}
                onClick={() => setMobileOpen(false)}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Drawer>

      <Container component="main" maxWidth={false} sx={{ maxWidth: MAX_WIDTH, pt: { xs: 3, [DESKTOP]: 4 }, pb: 6 }}>
        {/* Espaço do tamanho da barra, para o conteúdo não ficar por baixo dela */}
        <Toolbar sx={{ mt: { [DESKTOP]: FLOAT_GAP } }} />
        <Outlet />
      </Container>
    </Box>
  )
}
