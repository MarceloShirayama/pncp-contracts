import { useCallback } from 'react';
import { checkResultadosStream } from '../api';
import { useCheck } from '../CheckContext';
import type { CheckResultadosResult } from '../types';
import ResultBanner from './ui/ResultBanner';
import SectionCard from './ui/SectionCard';
import Spinner from './ui/Spinner';
import StatRow from './ui/StatRow';

export default function CheckResultadosSection() {
  const {
    isChecking,
    result,
    error,
    contractRef,
    contractCurrent,
    contractTotal,
    itemCurrent,
    isCancelling,
    startCheck,
    updateProgress,
    completeCheck,
    failCheck,
    cancelCheck,
  } = useCheck();

  const handleCheck = useCallback(async () => {
    const abortController = new AbortController();
    startCheck(abortController);
    try {
      const result: CheckResultadosResult = await checkResultadosStream(
        (event) => {
          if (event.type === 'total' || event.type === 'contractStart' || event.type === 'itemProgress') {
            updateProgress(event);
          }
        },
        abortController.signal,
      );
      completeCheck(result);
    } catch (err) {
      if (err instanceof Error && err.message === 'Verificação cancelada') {
        failCheck('Verificação cancelada pelo usuário');
      } else {
        failCheck(err instanceof Error ? err.message : 'Erro desconhecido');
      }
    }
  }, [startCheck, updateProgress, completeCheck, failCheck]);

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
          disabled={isChecking}
          className="bg-accent text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-2"
        >
          {isChecking ? (
            <>
              <Spinner />
              Verificando...
            </>
          ) : (
            'Verificar Resultados'
          )}
        </button>

        {isChecking && contractTotal > 0 && (
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex items-center gap-2 text-text-primary">
              <Spinner />
              <span>
                Contrato {contractCurrent} de {contractTotal}
              </span>
            </div>
            {contractRef && (
              <p className="text-xs text-text-muted truncate" title={contractRef}>
                {contractRef}
              </p>
            )}
            <p className="text-xs text-text-muted">
              Itens verificados: {itemCurrent}
            </p>
          </div>
        )}

        {isChecking && (
          <div className="mt-3">
            <button
              type="button"
              onClick={cancelCheck}
              disabled={isCancelling}
              className="border border-danger/40 text-danger text-xs font-medium px-3 py-1.5 rounded-md hover:bg-danger/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {isCancelling ? 'Cancelando...' : 'Cancelar'}
            </button>
          </div>
        )}

        {isCancelling && (
          <p className="mt-2 text-xs text-text-muted">Cancelando verificação...</p>
        )}
      </SectionCard>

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