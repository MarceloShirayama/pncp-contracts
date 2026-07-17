import { useState } from 'react';
import CheckResultadosSection from './components/CheckResultadosSection';
import ContractDetail from './components/ContractDetail';
import ContractsList from './components/ContractsList';
import ExportSection from './components/ExportSection';
import ImportSection from './components/ImportSection';
import { ThemeProvider, useTheme } from './ThemeContext';
import type { Contrato } from './types';

type Tab = 'importar' | 'contratos' | 'verificar' | 'exportar';

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-muted transition-colors"
      aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
    >
      {theme === 'dark' ? (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ) : (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
        </svg>
      )}
    </button>
  );
}

function AppContent() {
  const [tab, setTab] = useState<Tab>('importar');
  const [selectedContrato, setSelectedContrato] = useState<Contrato | null>(null);

  const tabs: { key: Tab; label: string }[] = [
    { key: 'importar', label: 'Importar' },
    { key: 'contratos', label: 'Contratos' },
    { key: 'verificar', label: 'Resultados' },
    { key: 'exportar', label: 'Exportar' },
  ];

  return (
    <div className="min-h-screen bg-surface-muted text-text-primary">
      <header className="bg-surface border-b border-border px-4 sm:px-6 py-3 sm:py-4">
        <div className="max-w-7xl mx-auto flex flex-row items-center justify-between gap-1">
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-text-primary">PNCP Contracts</h1>
            <p className="text-xs sm:text-sm text-text-muted">Gerenciamento de contratações do PNCP</p>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <nav className="bg-surface border-b border-border overflow-x-auto">
        <div className="max-w-7xl mx-auto flex px-4 sm:px-6 gap-1 min-w-0">
          {tabs.map((t) => (
            <button
              type="button"
              key={t.key}
              onClick={() => {
                setTab(t.key);
                setSelectedContrato(null);
              }}
              className={`whitespace-nowrap px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium border-b-2 transition-colors ${
                tab === t.key
                  ? 'border-accent text-accent'
                  : 'border-transparent text-text-muted hover:text-text-primary hover:border-border'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="p-3 sm:p-6 max-w-7xl mx-auto">
        {tab === 'importar' && <ImportSection />}
        {tab === 'contratos' && !selectedContrato && <ContractsList onSelect={setSelectedContrato} />}
        {tab === 'contratos' && selectedContrato && (
          <ContractDetail contrato={selectedContrato} onBack={() => setSelectedContrato(null)} />
        )}
        {tab === 'verificar' && <CheckResultadosSection />}
        {tab === 'exportar' && <ExportSection />}
      </main>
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
