import { useState } from 'react';
import { exportXlsx } from '../api';

export default function ExportSection() {
  const [ano, setAno] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExport = async () => {
    setLoading(true);
    setError(null);
    try {
      await exportXlsx(ano || undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao exportar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Exportar para XLSX</h2>
      <p className="text-sm text-gray-600 mb-4">
        Baixa todos os contratos como planilha Excel. Opcionalmente filtre por ano.
      </p>

      <div className="flex gap-3 items-end">
        <div>
          <label htmlFor="export-ano" className="block text-xs font-medium text-gray-600 mb-1">
            Ano (opcional)
          </label>
          <input
            id="export-ano"
            type="text"
            value={ano}
            onChange={(e) => setAno(e.target.value)}
            className="border border-gray-300 rounded px-3 py-1.5 text-sm w-24"
            placeholder="Ex: 2024"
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
