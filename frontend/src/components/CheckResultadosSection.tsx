import { useState } from 'react';
import { checkResultados } from '../api';
import type { CheckResultadosResult } from '../types';
import ResultBanner from './ui/ResultBanner';
import SectionCard from './ui/SectionCard';
import Spinner from './ui/Spinner';
import StatRow from './ui/StatRow';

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

      <SectionCard>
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
              <Spinner />
              Verificando...
            </>
          ) : (
            'Verificar Resultados'
          )}
        </button>
      </SectionCard>

      {loading && (
        <div className="mt-4 flex items-center gap-2 text-sm text-text-muted">
          <Spinner />
          <span>Verificando resultados...</span>
        </div>
      )}

      {error && <ResultBanner variant="error">{error}</ResultBanner>}

      {result && (
        <ResultBanner variant="success" className="py-3 space-y-1">
          <StatRow label="Contratos verificados" value={result.totalContratosVerificados} />
          <StatRow label="Itens verificados" value={result.totalItensVerificados} />
          <StatRow label="Itens atualizados" value={result.totalItensAtualizados} />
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
        </ResultBanner>
      )}
    </div>
  );
}
