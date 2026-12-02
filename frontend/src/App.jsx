import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { CssBaseline, ThemeProvider } from '@mui/material'
import Layout from './components/Layout'
import NotificationProvider from './components/NotificationProvider'
import AlunosPage from './pages/alunos/AlunosPage'
import CursosPage from './pages/cursos/CursosPage'
import DashboardPage from './pages/dashboard/DashboardPage'
import DepartamentosPage from './pages/departamentos/DepartamentosPage'
import ProfessoresPage from './pages/professores/ProfessoresPage'
import TccDetailPage from './pages/tccs/TccDetailPage'
import TccFormPage from './pages/tccs/TccFormPage'
import TccListPage from './pages/tccs/TccListPage'
import UnidadesAcademicasPage from './pages/unidades-academicas/UnidadesAcademicasPage'
import theme from './theme/theme'

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <NotificationProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/tccs" element={<TccListPage />} />
              <Route path="/tccs/novo" element={<TccFormPage />} />
              <Route path="/tccs/:id" element={<TccDetailPage />} />
              <Route path="/tccs/:id/editar" element={<TccFormPage />} />
              <Route path="/alunos" element={<AlunosPage />} />
              <Route path="/professores" element={<ProfessoresPage />} />
              <Route path="/cursos" element={<CursosPage />} />
              <Route path="/departamentos" element={<DepartamentosPage />} />
              <Route path="/unidades-academicas" element={<UnidadesAcademicasPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="*" element={<Navigate to="/tccs" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </NotificationProvider>
    </ThemeProvider>
  )
}
