import { useState } from 'react'
import { fetchContratacoes } from '../api'
import type { FetchContratacoesResult, FetchContratacoesParams } from '../types'

export default function ImportSection() {
  const [form, setForm] = useState<FetchContratacoesParams>({
    dataInicial: '',
    dataFinal: '',
    codigoModalidadeContratacao: 1,
  })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<FetchContratacoesResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleChange = (field: keyof FetchContratacoesParams, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: field === 'codigoModalidadeContratacao' ? Number(value) : value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const res = await fetchContratacoes(form)
      setResult(res)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Importar Contratações do PNCP</h2>

      <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Data Inicial
            </label>
            <input
              type="date"
              required
              value={form.dataInicial}
              onChange={(e) => handleChange('dataInicial', e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Data Final
            </label>
            <input
              type="date"
              required
              value={form.dataFinal}
              onChange={(e) => handleChange('dataFinal', e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Modalidade de Contratação
          </label>
          <select
            required
            value={form.codigoModalidadeContratacao}
            onChange={(e) => handleChange('codigoModalidadeContratacao', e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
          >
            <option value={1}>Dispensa de Licitação</option>
            <option value={2}>Inexigibilidade</option>
            <option value={3}>Pregão</option>
            <option value={4}>Concorrência</option>
            <option value={5}>Concurso</option>
            <option value={6}>Leilão</option>
            <option value={7}>Diálogo Competitivo</option>
            <option value={8}>Manifestação de Interesse</option>
            <option value={99}>Outros</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              CNPJ do Órgão (opcional)
            </label>
            <input
              type="text"
              value={form.cnpj ?? ''}
              onChange={(e) => handleChange('cnpj', e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
              placeholder="Apenas números"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Código da Unidade (opcional)
            </label>
            <input
              type="text"
              value={form.codigoUnidade ?? ''}
              onChange={(e) => handleChange('codigoUnidade', e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              UF (opcional)
            </label>
            <input
              type="text"
              value={form.uf ?? ''}
              onChange={(e) => handleChange('uf', e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
              placeholder="Ex: SP"
              maxLength={2}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Modo de Disputa (opcional)
            </label>
            <input
              type="number"
              value={form.codigoModoDisputa ?? ''}
              onChange={(e) => handleChange('codigoModoDisputa', e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-2 rounded text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Importando...' : 'Importar'}
        </button>
      </form>

      {loading && (
        <p className="mt-4 text-sm text-gray-500">Importando contratacoes...</p>
      )}

      {error && (
        <div className="mt-4 bg-red-50 border border-red-200 text-red-700 rounded px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-4 bg-green-50 border border-green-200 text-green-800 rounded px-4 py-3 text-sm space-y-1">
          <p>Total de contratos: <strong>{result.totalContratos}</strong></p>
          <p>Páginas processadas: <strong>{result.paginasProcessadas}</strong></p>
          {result.erros.length > 0 && (
            <div>
              <p className="font-medium">Erros:</p>
              <ul className="list-disc list-inside">
                {result.erros.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
