import { List } from '@phosphor-icons/react';
import { useCallback, useRef, useState } from 'react';
import { CheckProvider } from './CheckContext';
import { ImportProvider } from './ImportContext';
import { ThemeProvider, useTheme } from './ThemeContext';
import Sidebar from './components/Sidebar';
import ContratosPage from './pages/ContratosPage';
import ExportPage from './pages/ExportPage';
import ImportPage from './pages/ImportPage';
import ItensPage from './pages/ItensPage';
import ResultadosPage from './pages/ResultadosPage';

type Tab = 'importar' | 'contratos' | 'verificar' | 'exportar' | 'itens';

function AppContent() {
  const [tab, setTab] = useState<Tab>('contratos');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pendingContratoId, setPendingContratoId] = useState<number | null>(null);
  const detailSourceTab = useRef<Tab | null>(null);
  const { theme, toggleTheme } = useTheme();

  const handleTabChange = (newTab: Tab) => {
    detailSourceTab.current = null;
    setPendingContratoId(null);
    setTab(newTab);
  };

  const handleViewContrato = useCallback((id: number) => {
    detailSourceTab.current = 'itens';
    setPendingContratoId(id);
    setTab('contratos');
  }, []);

  const handleClearPendingContrato = useCallback(() => {
    setPendingContratoId(null);
  }, []);

  const handleSelectContrato = useCallback(() => {
    detailSourceTab.current = null;
  }, []);

  const handleBackFromDetail = useCallback(() => {
    if (detailSourceTab.current === 'itens') {
      setPendingContratoId(null);
      setTab('itens');
    }
  }, []);

  const pageClass = (pageTab: Tab) =>
    pageTab !== tab ? 'hidden' : '';

  return (
    <div className="flex min-h-screen bg-surface-muted text-text-primary">
      <Sidebar
        activeTab={tab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((p) => !p)}
        onTabChange={handleTabChange}
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 overflow-auto p-4 sm:p-6 relative">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden fixed top-4 left-4 z-40 p-2 rounded-lg bg-surface border border-border text-text-muted hover:text-text-primary hover:bg-surface-muted transition-colors shadow-md"
            aria-label="Abrir menu"
          >
            <List size={20} />
          </button>
          <div className={pageClass('importar')}><ImportPage /></div>
          <div className={pageClass('contratos')}>
            <ContratosPage
              pendingContratoId={pendingContratoId}
              onClearPendingContrato={handleClearPendingContrato}
              onBackFromDetail={handleBackFromDetail}
              onSelectContrato={handleSelectContrato}
            />
          </div>
          <div className={pageClass('verificar')}><ResultadosPage /></div>
          <div className={pageClass('exportar')}><ExportPage /></div>
          <div className={pageClass('itens')}><ItensPage onViewContrato={handleViewContrato} /></div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <CheckProvider>
        <ImportProvider>
          <AppContent />
        </ImportProvider>
      </CheckProvider>
    </ThemeProvider>
  );
}
