import { useState } from 'react';
import { checkResultados } from '../api';
import type { CheckResultadosResult } from '../types';

export default function CheckResultadosSection() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CheckResultadosResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCheck = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await checkResultados();
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Verificar Resultados</h2>
      <p className="text-sm text-gray-600 mb-4">
        Verifica atualizações de resultados para contratos com proposta encerrada.
      </p>

      <button
        type="button"
        onClick={handleCheck}
        disabled={loading}
        className="bg-amber-600 text-white px-6 py-2 rounded text-sm font-medium hover:bg-amber-700 disabled:opacity-50"
      >
        {loading ? 'Verificando...' : 'Verificar Resultados'}
      </button>

      {loading && <p className="mt-4 text-sm text-gray-500">Verificando resultados...</p>}

      {error && (
        <div className="mt-4 bg-red-50 border border-red-200 text-red-700 rounded px-4 py-3 text-sm">{error}</div>
      )}

      {result && (
        <div className="mt-4 bg-green-50 border border-green-200 text-green-800 rounded px-4 py-3 text-sm space-y-1">
          <p>
            Contratos verificados: <strong>{result.totalContratosVerificados}</strong>
          </p>
          <p>
            Itens verificados: <strong>{result.totalItensVerificados}</strong>
          </p>
          <p>
            Itens atualizados: <strong>{result.totalItensAtualizados}</strong>
          </p>
          {result.erros.length > 0 && (
            <div>
              <p className="font-medium">Erros:</p>
              <ul className="list-disc list-inside">
                {result.erros.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
