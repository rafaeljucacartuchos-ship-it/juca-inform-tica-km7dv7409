import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { GlobalErrorBoundary } from '@/components/GlobalErrorBoundary'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { WorkspaceProvider } from '@/hooks/use-workspace'
import { AuthProvider } from '@/hooks/use-auth'
import { NotificationsProvider } from '@/hooks/use-notifications'
import { SoundPreferencesProvider } from '@/hooks/use-sound-preferences'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { PermissionRoute } from '@/components/PermissionRoute'
import { useDefaultRoute } from '@/hooks/use-default-route'
import Layout from '@/components/Layout'
import Login from '@/pages/Login'
import Dashboard from '@/pages/Dashboard'
import SemAcesso from '@/pages/SemAcesso'
import OrdensDeServico from '@/pages/OrdensDeServico'
import OrdemDetail from '@/pages/OrdemDetail'
import OrdemAssinatura from '@/pages/OrdemAssinatura'
import OrcamentoDetail from '@/pages/OrcamentoDetail'
import OrcamentoPrint from '@/pages/OrcamentoPrint'
import OrcamentosList from '@/pages/OrcamentosList'
import LaudosList from '@/pages/LaudosList'
import LaudoDetail from '@/pages/LaudoDetail'
import LaudoPrint from '@/pages/LaudoPrint'
import PosVendaJuquinha from '@/pages/PosVenda'
import PedidoMercadorias from '@/pages/PedidoMercadorias'
import Precificacao from '@/pages/Precificacao'
import LocacaoImpressoras from '@/pages/LocacaoImpressoras'
import Campanhas from '@/pages/Campanhas'
import Clientes from '@/pages/Clientes'
import ClienteDetail from '@/pages/ClienteDetail'
import Servicos from '@/pages/Servicos'
import Relatorios from '@/pages/Relatorios'
import RelatorioCategoriasPrint from '@/pages/RelatorioCategoriasPrint'
import RelatoriosAvaliacoes from '@/pages/RelatoriosAvaliacoes'
import Tecnicos from '@/pages/Tecnicos'
import Produtos from '@/pages/Produtos'
import Equipamentos from '@/pages/Equipamentos'
import TiposAtendimento from '@/pages/TiposAtendimento'
import OrdemShare from '@/pages/OrdemShare'
import OrdemPrint from '@/pages/OrdemPrint'
import PropostaPublica from '@/pages/PropostaPublica'
import PropostaLocacaoPublica from '@/pages/PropostaLocacaoPublica'
import AvaliacaoPublica from '@/pages/AvaliacaoPublica'
import NotFound from '@/pages/NotFound'
import { PwaInstallHint } from '@/components/PwaInstallHint'
import { offlinePb } from '@/lib/offline-pb'
import { toast } from '@/hooks/use-toast'
import { registerServiceWorker } from '@/lib/register-sw'
import { StaleAppBanner } from '@/components/StaleAppBanner'
import { useLowStockMonitor } from '@/hooks/use-low-stock-monitor'

function LowStockWatcher() {
  useLowStockMonitor()
  return null
}

function RoleBasedHomeRedirect() {
  const defaultRoute = useDefaultRoute()
  return <Navigate to={defaultRoute} replace />
}

function OfflineSyncToasts() {
  useEffect(() => {
    // Quando voltar online e a fila for processada, exibe toast de sucesso/erro.
    const off = offlinePb.onSyncComplete((e) => {
      const detail = (e.detail || {}) as { processed?: number; failed?: unknown }
      if (detail.failed) {
        toast({
          title: 'Falha ao sincronizar algumas alterações',
          description: 'As operações pendentes permanecerão na fila.',
          variant: 'destructive',
        })
      } else if (detail.processed && detail.processed > 0) {
        toast({
          title: 'Sincronização concluída',
          description: `${detail.processed} alteração(ões) sincronizada(s) com sucesso!`,
        })
      }
    })
    return off
  }, [])
  return null
}

const App = () => {
  useEffect(() => {
    // Registers /sw.js with updateViaCache:'none' so deployed updates reach
    // installed PWAs. See src/lib/register-sw.ts for the full rationale.
    void registerServiceWorker()
  }, [])

  return (
    <BrowserRouter>
      <GlobalErrorBoundary>
        <AuthProvider>
          <SoundPreferencesProvider>
            <NotificationsProvider>
              <TooltipProvider>
                <WorkspaceProvider>
                  <Toaster />
                  <Sonner />
                  <StaleAppBanner />
                  <PwaInstallHint />
                  <OfflineSyncToasts />
                  <LowStockWatcher />
                  <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route element={<ProtectedRoute />}>
                      <Route element={<PermissionRoute module="ordens" />}>
                        <Route path="/ordens/:id/imprimir" element={<OrdemPrint />} />
                        <Route path="/ordens/:id/print" element={<OrdemPrint />} />
                        <Route path="/ordens/:id/assinatura" element={<OrdemAssinatura />} />
                      </Route>
                      <Route element={<PermissionRoute module="orcamentos" />}>
                        <Route path="/orcamentos/:id/imprimir" element={<OrcamentoPrint />} />
                        {/* Compat: links antigos gerados com /print (bug v0.0.4xx) caem no NotFound */}
                        <Route path="/orcamentos/:id/print" element={<OrcamentoPrint />} />
                      </Route>
                      <Route element={<PermissionRoute module="laudos" />}>
                        <Route path="/laudos/:id/imprimir" element={<LaudoPrint />} />
                      </Route>
                      <Route element={<PermissionRoute module="relatorios" />}>
                        <Route
                          path="/relatorios/categorias/imprimir"
                          element={<RelatorioCategoriasPrint />}
                        />
                      </Route>
                      <Route element={<Layout />}>
                        <Route path="/" element={<RoleBasedHomeRedirect />} />
                        <Route path="/sem-acesso" element={<SemAcesso />} />
                        <Route element={<PermissionRoute module="dashboard" />}>
                          <Route path="/dashboard" element={<Dashboard />} />
                        </Route>
                        <Route element={<PermissionRoute module="ordens" />}>
                          <Route path="/ordens" element={<OrdensDeServico />} />
                          <Route path="/ordens/:id" element={<OrdemDetail />} />
                        </Route>
                        <Route element={<PermissionRoute module="orcamentos" />}>
                          <Route path="/orcamentos" element={<OrcamentosList />} />
                          <Route path="/orcamentos/novo" element={<OrcamentoDetail />} />
                          <Route path="/orcamentos/:id" element={<OrcamentoDetail />} />
                        </Route>
                        <Route element={<PermissionRoute module="laudos" />}>
                          <Route path="/laudos" element={<LaudosList />} />
                          <Route path="/laudos/novo" element={<LaudoDetail />} />
                          <Route path="/laudos/:id" element={<LaudoDetail />} />
                        </Route>
                        <Route element={<PermissionRoute module="precificacao" />}>
                          <Route path="/precificacao" element={<Precificacao />} />
                        </Route>
                        <Route element={<PermissionRoute module="locacao" />}>
                          <Route path="/locacao" element={<LocacaoImpressoras />} />
                        </Route>
                        <Route element={<PermissionRoute module="pedido_mercadoria" />}>
                          <Route path="/pedido-mercadorias" element={<PedidoMercadorias />} />
                        </Route>
                        <Route element={<PermissionRoute module="pos_venda" />}>
                          <Route path="/pos-venda" element={<PosVendaJuquinha />} />
                        </Route>{' '}
                        <Route element={<PermissionRoute module="campanhas" />}>
                          <Route path="/campanhas" element={<Campanhas />} />
                        </Route>
                        <Route element={<PermissionRoute module="clientes" />}>
                          <Route path="/clientes" element={<Clientes />} />
                          <Route path="/clientes/:id" element={<ClienteDetail />} />
                        </Route>
                        <Route element={<PermissionRoute module="servicos" />}>
                          <Route path="/servicos" element={<Servicos />} />
                        </Route>
                        <Route element={<PermissionRoute module="produtos" />}>
                          <Route path="/produtos" element={<Produtos />} />
                        </Route>
                        <Route element={<PermissionRoute module="equipamentos" />}>
                          <Route path="/equipamentos" element={<Equipamentos />} />
                        </Route>
                        <Route element={<PermissionRoute module="relatorios" />}>
                          <Route path="/relatorios" element={<Relatorios />} />
                          <Route path="/relatorios/avaliacoes" element={<RelatoriosAvaliacoes />} />
                        </Route>
                        <Route element={<PermissionRoute module="tecnicos" />}>
                          <Route path="/tecnicos" element={<Tecnicos />} />
                        </Route>
                        <Route element={<PermissionRoute module="service_types" />}>
                          <Route path="/tipos-atendimento" element={<TiposAtendimento />} />
                        </Route>
                      </Route>
                    </Route>
                    <Route path="/share/:id" element={<OrdemShare />} />
                    <Route path="/proposta/:token" element={<PropostaPublica />} />
                    <Route path="/proposta-locacao/:id" element={<PropostaLocacaoPublica />} />
                    <Route path="/avaliar/:token" element={<AvaliacaoPublica />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </WorkspaceProvider>
              </TooltipProvider>
            </NotificationsProvider>
          </SoundPreferencesProvider>
        </AuthProvider>
      </GlobalErrorBoundary>
    </BrowserRouter>
  )
}

export default App
