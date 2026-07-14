import { useState } from 'react';
import { exportXlsx } from '../api';
import type { ExportParams } from '../types';

export default function ExportSection() {
  const [filters, setFilters] = useState<ExportParams>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExport = async () => {
    setLoading(true);
    setError(null);
    try {
      await exportXlsx(filters);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao exportar');
    } finally {
      setLoading(false);
    }
  };

  const setFilter = (field: keyof ExportParams, value: string) => {
    setFilters((p) => ({ ...p, [field]: value || undefined }));
  };

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Exportar para XLSX</h2>
      <p className="text-sm text-gray-600 mb-4">
        Baixa os contratos como planilha Excel. Use os filtros para refinar a exportação.
      </p>

      <div className="flex gap-3 mb-4 flex-wrap items-end">
        <div>
          <label htmlFor="export-modalidade" className="block text-xs font-medium text-gray-600 mb-1">
            Modalidade
          </label>
          <select
            id="export-modalidade"
            value={filters.modalidade ?? ''}
            onChange={(e) => setFilter('modalidade', e.target.value)}
            className="border border-gray-300 rounded px-3 py-1.5 text-sm w-40"
          >
            <option value="">Todas</option>
            <option value="Pregão - Eletrônico">Pregão - Eletrônico</option>
            <option value="Dispensa de Licitação">Dispensa de Licitação</option>
          </select>
        </div>
        <div>
          <label htmlFor="export-encerramento-inicio" className="block text-xs font-medium text-gray-600 mb-1">
            Encerramento Início
          </label>
          <input
            id="export-encerramento-inicio"
            type="date"
            value={filters.dataEncerramentoInicio ?? ''}
            onChange={(e) => setFilter('dataEncerramentoInicio', e.target.value)}
            className="border border-gray-300 rounded px-3 py-1.5 text-sm w-40"
          />
        </div>
        <div>
          <label htmlFor="export-encerramento-fim" className="block text-xs font-medium text-gray-600 mb-1">
            Encerramento Fim
          </label>
          <input
            id="export-encerramento-fim"
            type="date"
            value={filters.dataEncerramentoFim ?? ''}
            onChange={(e) => setFilter('dataEncerramentoFim', e.target.value)}
            className="border border-gray-300 rounded px-3 py-1.5 text-sm w-40"
          />
        </div>
        <div>
          <label htmlFor="export-publicacao-inicio" className="block text-xs font-medium text-gray-600 mb-1">
            Publicação Início
          </label>
          <input
            id="export-publicacao-inicio"
            type="date"
            value={filters.dataPublicacaoInicio ?? ''}
            onChange={(e) => setFilter('dataPublicacaoInicio', e.target.value)}
            className="border border-gray-300 rounded px-3 py-1.5 text-sm w-40"
          />
        </div>
        <div>
          <label htmlFor="export-publicacao-fim" className="block text-xs font-medium text-gray-600 mb-1">
            Publicação Fim
          </label>
          <input
            id="export-publicacao-fim"
            type="date"
            value={filters.dataPublicacaoFim ?? ''}
            onChange={(e) => setFilter('dataPublicacaoFim', e.target.value)}
            className="border border-gray-300 rounded px-3 py-1.5 text-sm w-40"
          />
        </div>
        <button
          type="button"
          onClick={handleExport}
          disabled={loading}
          className="bg-green-600 text-white px-6 py-2 rounded text-sm font-medium hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? 'Exportando...' : 'Exportar XLSX'}
        </button>
      </div>

      {loading && <p className="mt-4 text-sm text-gray-500">Gerando arquivo...</p>}

      {error && (
        <div className="mt-4 bg-red-50 border border-red-200 text-red-700 rounded px-4 py-3 text-sm">{error}</div>
      )}
    </div>
  );
}
