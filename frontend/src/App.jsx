import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/authStore'
import { WorkspaceProvider } from './context/WorkspaceContext'
import { dashboardPages } from './data/intelligenceData'
import { CanvasPage } from './pages/CanvasPage'
import { BriefsPage } from './pages/BriefsPage'
import { AlertsPage } from './pages/AlertsPage'
import { EntityProfilePage } from './pages/EntityProfilePage'
import { IntelligencePage } from './pages/IntelligencePage'
import { LoginPage } from './pages/LoginPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { ImportedIntelligencePage } from './pages/ImportedIntelligencePage'
import { ImportedRecordDetailPage } from './pages/ImportedRecordDetailPage'
import './App.css'

function RoutedPage({ pageKey }) {
  if (pageKey === 'canvas') return <CanvasPage />
  return <IntelligencePage {...dashboardPages[pageKey]} pageKey={pageKey} />
}

function WorkspaceRoutes() {
  return <Routes>
    <Route path="/" element={<Navigate to="/canvas" replace />} />
    <Route path="/signals/:id" element={<EntityProfilePage kind="signal" />} />
    <Route path="/companies/:id" element={<EntityProfilePage kind="company" />} />
    <Route path="/patents/:id" element={<EntityProfilePage kind="patent" />} />
    <Route path="/research/:id" element={<EntityProfilePage kind="research" />} />
    <Route path="/regulations/:id" element={<EntityProfilePage kind="regulation" />} />
    <Route path="/briefs" element={<BriefsPage />} />
    <Route path="/alerts" element={<AlertsPage />} />
    <Route path="/imports" element={<ImportedIntelligencePage />} />
    <Route path="/imports/:id" element={<ImportedRecordDetailPage />} />
    {Object.keys(dashboardPages).map((pageKey) => <Route key={pageKey} path={`/${pageKey}`} element={<RoutedPage pageKey={pageKey} />} />)}
    <Route path="*" element={<Navigate to="/canvas" replace />} />
  </Routes>
}

function RequireAuth({ children }) {
  const { user, status } = useAuth()
  if (status === 'checking') return <main className="auth-loading">Checking your secure workspace…</main>
  return user ? children : <Navigate to="/login" replace />
}

function App() {
  return <BrowserRouter><AuthProvider><Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    <Route path="/reset-password" element={<ResetPasswordPage />} />
    <Route path="/*" element={<RequireAuth><WorkspaceProvider><AppShell><WorkspaceRoutes /></AppShell></WorkspaceProvider></RequireAuth>} />
  </Routes></AuthProvider></BrowserRouter>
}

export default App
