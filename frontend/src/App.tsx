import { useState } from 'react';
import CheckResultadosSection from './components/CheckResultadosSection';
import ContractDetail from './components/ContractDetail';
import ContractsList from './components/ContractsList';
import ExportSection from './components/ExportSection';
import ImportSection from './components/ImportSection';
import type { Contrato } from './types';

type Tab = 'importar' | 'contratos' | 'verificar' | 'exportar';

export default function App() {
  const [tab, setTab] = useState<Tab>('importar');
  const [selectedContrato, setSelectedContrato] = useState<Contrato | null>(null);

  const tabs: { key: Tab; label: string }[] = [
    { key: 'importar', label: 'Importar' },
    { key: 'contratos', label: 'Contratos' },
    { key: 'verificar', label: 'Resultados' },
    { key: 'exportar', label: 'Exportar' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 text-gray-900">
      <header className="bg-white shadow-sm border-b border-gray-200 px-4 sm:px-6 py-3 sm:py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-gray-800">PNCP Contracts</h1>
            <p className="text-xs sm:text-sm text-gray-400">Gerenciamento de contratações do PNCP</p>
          </div>
        </div>
      </header>

      <nav className="bg-white border-b border-gray-200 overflow-x-auto">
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
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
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
