import { useState } from 'react'
import ImportSection from './components/ImportSection'
import ContractsList from './components/ContractsList'
import ContractDetail from './components/ContractDetail'
import CheckResultadosSection from './components/CheckResultadosSection'
import ExportSection from './components/ExportSection'
import type { Contrato } from './types'

type Tab = 'importar' | 'contratos' | 'verificar' | 'exportar'

export default function App() {
  const [tab, setTab] = useState<Tab>('importar')
  const [selectedContrato, setSelectedContrato] = useState<Contrato | null>(null)

  const tabs: { key: Tab; label: string }[] = [
    { key: 'importar', label: 'Importar' },
    { key: 'contratos', label: 'Contratos' },
    { key: 'verificar', label: 'Verificar Resultados' },
    { key: 'exportar', label: 'Exportar' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <h1 className="text-xl font-bold tracking-tight">PNCP Contracts</h1>
        <p className="text-sm text-gray-500">
          Gerenciamento de contratações do PNCP
        </p>
      </header>

      <nav className="bg-white border-b border-gray-200 px-6 flex gap-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => {
              setTab(t.key)
              setSelectedContrato(null)
            }}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition ${
              tab === t.key
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="p-6 max-w-7xl mx-auto">
        {tab === 'importar' && <ImportSection />}
        {tab === 'contratos' && !selectedContrato && (
          <ContractsList onSelect={setSelectedContrato} />
        )}
        {tab === 'contratos' && selectedContrato && (
          <ContractDetail
            contrato={selectedContrato}
            onBack={() => setSelectedContrato(null)}
          />
        )}
        {tab === 'verificar' && <CheckResultadosSection />}
        {tab === 'exportar' && <ExportSection />}
      </main>
    </div>
  )
}
