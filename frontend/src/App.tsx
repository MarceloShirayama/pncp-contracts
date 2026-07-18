import { List } from '@phosphor-icons/react';
import { useState } from 'react';
import { CheckProvider } from './CheckContext';
import { ImportProvider } from './ImportContext';
import { ThemeProvider, useTheme } from './ThemeContext';
import Sidebar from './components/Sidebar';
import ContratosPage from './pages/ContratosPage';
import ExportPage from './pages/ExportPage';
import ImportPage from './pages/ImportPage';
import ResultadosPage from './pages/ResultadosPage';

type Tab = 'importar' | 'contratos' | 'verificar' | 'exportar';

function AppContent() {
  const [tab, setTab] = useState<Tab>('contratos');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const handleTabChange = (newTab: Tab) => {
    setTab(newTab);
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
          {tab === 'importar' && <ImportPage />}
          {tab === 'contratos' && <ContratosPage />}
          {tab === 'verificar' && <ResultadosPage />}
          {tab === 'exportar' && <ExportPage />}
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
