// src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import ProtectedRoute from '@/components/ProtectedRoute'
import MainLayout    from '@/components/MainLayout'

// Páginas públicas
import Home      from '@/pages/Home'
import Login     from '@/pages/Login'
import SemAcesso from '@/pages/SemAcesso'

// Páginas protegidas
import Dashboard     from '@/pages/Dashboard'
import Estoque       from '@/pages/func/Estoque'
import Produtos      from '@/pages/func/Produtos'
import Clientes      from '@/pages/func/Clientes'
import Vendas        from '@/pages/func/Vendas'
import Scanner       from '@/pages/func/Scanner'
import Comprovante   from '@/pages/func/Comprovante'
import Pagamentos    from '@/pages/admin/Pagamentos'
import Financeiro    from '@/pages/admin/Financeiro'
import Relatorios    from '@/pages/admin/Relatorios'
import Usuarios      from '@/pages/admin/Usuarios'
import Configuracoes from '@/pages/admin/Configuracoes'
import Notificacoes  from '@/pages/Notificacoes'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* ── Públicas (sem layout) ──────────────────────── */}
          <Route path="/"           element={<Home />}      />
          <Route path="/login"      element={<Login />}     />
          <Route path="/sem-acesso" element={<SemAcesso />} />

          {/* ── Protegidas (com MainLayout) ────────────────── */}
          <Route path="/dashboard" element={
            <ProtectedRoute page="dashboard">
              <MainLayout><Dashboard /></MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/estoque" element={
            <ProtectedRoute page="estoque">
              <MainLayout><Estoque /></MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/produtos" element={
            <ProtectedRoute page="produtos">
              <MainLayout><Produtos /></MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/clientes" element={
            <ProtectedRoute page="clientes">
              <MainLayout><Clientes /></MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/vendas" element={
            <ProtectedRoute page="vendas">
              <MainLayout><Vendas /></MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/pagamentos" element={
            <ProtectedRoute page="pagamentos">
              <MainLayout><Pagamentos /></MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/scanner" element={
            <ProtectedRoute page="scanner">
              <MainLayout><Scanner /></MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/comprovante" element={
            <ProtectedRoute page="comprovante">
              <MainLayout><Comprovante /></MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/financeiro" element={
            <ProtectedRoute page="financeiro">
              <MainLayout><Financeiro /></MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/relatorios" element={
            <ProtectedRoute page="relatorios">
              <MainLayout><Relatorios /></MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/usuarios" element={
            <ProtectedRoute page="usuarios">
              <MainLayout><Usuarios /></MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/configuracoes" element={
            <ProtectedRoute page="configuracoes">
              <MainLayout><Configuracoes /></MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/notificacoes" element={
            <ProtectedRoute page="notificacoes">
              <MainLayout><Notificacoes /></MainLayout>
            </ProtectedRoute>
          } />

          {/* ── Fallback ──────────────────────────────────── */}
          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}