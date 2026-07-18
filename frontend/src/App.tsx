import { List } from '@phosphor-icons/react';
import { useState } from 'react';
import { ImportProvider } from './ImportContext';
import { ThemeProvider, useTheme } from './ThemeContext';
import CheckResultadosSection from './components/CheckResultadosSection';
import ContractDetail from './components/ContractDetail';
import ContractsList from './components/ContractsList';
import ExportSection from './components/ExportSection';
import ImportSection from './components/ImportSection';
import Sidebar from './components/Sidebar';
import type { Contrato } from './types';

type Tab = 'importar' | 'contratos' | 'verificar' | 'exportar';

function AppContent() {
  const [tab, setTab] = useState<Tab>('contratos');
  const [selectedContrato, setSelectedContrato] = useState<Contrato | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const handleTabChange = (newTab: Tab) => {
    setTab(newTab);
    setSelectedContrato(null);
  };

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
          {tab === 'importar' && <ImportSection />}
          {tab === 'contratos' && (
            <>
              <div className={selectedContrato ? 'hidden' : ''}>
                <ContractsList onSelect={setSelectedContrato} />
              </div>
              {selectedContrato && (
                <ContractDetail contrato={selectedContrato} onBack={() => setSelectedContrato(null)} />
              )}
            </>
          )}
          {tab === 'verificar' && <CheckResultadosSection />}
          {tab === 'exportar' && <ExportSection />}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ImportProvider>
        <AppContent />
      </ImportProvider>
    </ThemeProvider>
  );
}
