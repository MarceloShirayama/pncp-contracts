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
    <div className="max-w-2xl">
      <h2 className="text-base font-semibold text-text-primary mb-4">Exportar para XLSX</h2>

      <div className="bg-surface border border-border rounded-lg p-4 sm:p-5">
        <p className="text-sm text-text-muted mb-4">
          Baixa os contratos como planilha Excel. Use os filtros para refinar a exportação.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          <div>
            <label htmlFor="export-modalidade" className="block text-xs font-medium text-text-secondary mb-1">
              Modalidade
            </label>
            <select
              id="export-modalidade"
              value={filters.modalidade ?? ''}
              onChange={(e) => setFilter('modalidade', e.target.value)}
              className="w-full border border-border rounded-md px-2.5 py-1.5 text-xs text-text-primary bg-surface focus:ring-1 focus:ring-accent focus:border-accent outline-none"
            >
              <option value="">Todas</option>
              <option value="Pregão">Pregão</option>
              <option value="Dispensa">Dispensa</option>
            </select>
          </div>
          <div>
            <label htmlFor="export-encerramento-inicio" className="block text-xs font-medium text-text-secondary mb-1">
              Encerramento Início
            </label>
            <input
              id="export-encerramento-inicio"
              type="date"
              value={filters.dataEncerramentoInicio ?? ''}
              onChange={(e) => setFilter('dataEncerramentoInicio', e.target.value)}
              className="w-full border border-border rounded-md px-2.5 py-1.5 text-xs text-text-primary bg-surface focus:ring-1 focus:ring-accent focus:border-accent outline-none [color-scheme:light] dark:[color-scheme:dark]"
            />
          </div>
          <div>
            <label htmlFor="export-encerramento-fim" className="block text-xs font-medium text-text-secondary mb-1">
              Encerramento Fim
            </label>
            <input
              id="export-encerramento-fim"
              type="date"
              value={filters.dataEncerramentoFim ?? ''}
              onChange={(e) => setFilter('dataEncerramentoFim', e.target.value)}
              className="w-full border border-border rounded-md px-2.5 py-1.5 text-xs text-text-primary bg-surface focus:ring-1 focus:ring-accent focus:border-accent outline-none [color-scheme:light] dark:[color-scheme:dark]"
            />
          </div>
          <div>
            <label htmlFor="export-publicacao-inicio" className="block text-xs font-medium text-text-secondary mb-1">
              Publicação Início
            </label>
            <input
              id="export-publicacao-inicio"
              type="date"
              value={filters.dataPublicacaoInicio ?? ''}
              onChange={(e) => setFilter('dataPublicacaoInicio', e.target.value)}
              className="w-full border border-border rounded-md px-2.5 py-1.5 text-xs text-text-primary bg-surface focus:ring-1 focus:ring-accent focus:border-accent outline-none [color-scheme:light] dark:[color-scheme:dark]"
            />
          </div>
          <div>
            <label htmlFor="export-publicacao-fim" className="block text-xs font-medium text-text-secondary mb-1">
              Publicação Fim
            </label>
            <input
              id="export-publicacao-fim"
              type="date"
              value={filters.dataPublicacaoFim ?? ''}
              onChange={(e) => setFilter('dataPublicacaoFim', e.target.value)}
              className="w-full border border-border rounded-md px-2.5 py-1.5 text-xs text-text-primary bg-surface focus:ring-1 focus:ring-accent focus:border-accent outline-none [color-scheme:light] dark:[color-scheme:dark]"
            />
          </div>
          <div className="flex items-end">
            <button
              type="button"
              onClick={handleExport}
              disabled={loading}
              className="w-full bg-accent text-white px-4 py-1.5 rounded-md text-xs font-medium hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Exportando...' : 'Exportar XLSX'}
            </button>
          </div>
        </div>
      </div>

      {loading && (
        <div className="mt-4 flex items-center gap-2 text-sm text-text-muted">
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span>Gerando arquivo...</span>
        </div>
      )}

      {error && (
        <div className="mt-4 bg-danger-bg border border-danger/20 text-danger rounded-lg px-4 py-2.5 text-sm">
          {error}
        </div>
      )}
    </div>
  );
}
