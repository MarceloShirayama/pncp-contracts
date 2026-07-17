import { useState } from 'react';
import CheckResultadosSection from './components/CheckResultadosSection';
import ContractDetail from './components/ContractDetail';
import ContractsList from './components/ContractsList';
import ExportSection from './components/ExportSection';
import ImportSection from './components/ImportSection';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import { ThemeProvider, useTheme } from './ThemeContext';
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
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          theme={theme}
          onToggleTheme={toggleTheme}
          onMobileMenuOpen={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 overflow-auto p-4 sm:p-6">
          {tab === 'importar' && <ImportSection />}
          {tab === 'contratos' && !selectedContrato && (
            <ContractsList onSelect={setSelectedContrato} />
          )}
          {tab === 'contratos' && selectedContrato && (
            <ContractDetail contrato={selectedContrato} onBack={() => setSelectedContrato(null)} />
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
      <AppContent />
    </ThemeProvider>
  );
}
