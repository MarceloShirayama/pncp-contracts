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
    <div className="max-w-2xl">
      <h2 className="text-base font-semibold text-text-primary mb-4">Verificar Resultados</h2>

      <div className="bg-surface border border-border rounded-lg p-4 sm:p-5">
        <p className="text-sm text-text-muted mb-4">
          Verifica atualizações de resultados para contratos com proposta encerrada.
        </p>

        <button
          type="button"
          onClick={handleCheck}
          disabled={loading}
          className="bg-accent text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Verificando...
            </>
          ) : (
            'Verificar Resultados'
          )}
        </button>
      </div>

      {loading && (
        <div className="mt-4 flex items-center gap-2 text-sm text-text-muted">
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span>Verificando resultados...</span>
        </div>
      )}

      {error && (
        <div className="mt-4 bg-danger-bg border border-danger/20 text-danger rounded-lg px-4 py-2.5 text-sm">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-4 bg-success-bg border border-success/20 text-success rounded-lg px-4 py-3 text-sm space-y-1">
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
            <div className="mt-2 pt-2 border-t border-success/20">
              <p className="font-medium">Erros:</p>
              <ul className="list-disc list-inside">
                {result.erros.map((e) => (
                  <li key={e} className="text-text-secondary">
                    {e}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
