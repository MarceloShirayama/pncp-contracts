import { useCallback, useRef, useState } from 'react';
import { useImport } from '../ImportContext';
import { fetchContratacoes } from '../api';
import type { FetchContratacoesParams } from '../types';
import ResultBanner from './ui/ResultBanner';
import SectionCard from './ui/SectionCard';
import StatRow from './ui/StatRow';

export default function ImportSection() {
  const { isImporting, result, error, startImport, updateProgress, completeImport, failImport } = useImport();
  const abortRef = useRef<AbortController | null>(null);
  const [form, setForm] = useState<FetchContratacoesParams>({
    dataInicial: '',
    dataFinal: '',
    codigoModalidadeContratacao: 6,
  });

  const handleChange = (field: keyof FetchContratacoesParams, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: field === 'codigoModalidadeContratacao' ? Number(value) : value,
    }));
  };

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const ac = new AbortController();
      abortRef.current = ac;
      startImport(ac);

      try {
        const res = await fetchContratacoes(
          form,
          (event) => {
            if (event.type === 'cancelled') return;
            updateProgress(event);
          },
          ac.signal,
        );
        completeImport(res);
      } catch (err) {
        if (err instanceof Error && err.message === 'Importação cancelada') return;
        failImport(err instanceof Error ? err.message : 'Erro desconhecido');
      }
    },
    [form, startImport, updateProgress, completeImport, failImport],
  );

  return (
    <div className="max-w-2xl">
      <h2 className="text-base font-semibold text-text-primary mb-4">Importar Contratações do PNCP</h2>

      <SectionCard>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="import-data-inicial" className="block text-xs font-medium text-text-secondary mb-1">
                Data Inicial
              </label>
              <input
                id="import-data-inicial"
                type="date"
                required
                value={form.dataInicial}
                onChange={(e) => handleChange('dataInicial', e.target.value)}
                className="w-full border border-border rounded-md px-3 py-1.5 text-sm text-text-primary bg-surface placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent outline-none [color-scheme:light] dark:[color-scheme:dark]"
              />
            </div>
            <div>
              <label htmlFor="import-data-final" className="block text-xs font-medium text-text-secondary mb-1">
                Data Final
              </label>
              <input
                id="import-data-final"
                type="date"
                required
                value={form.dataFinal}
                onChange={(e) => handleChange('dataFinal', e.target.value)}
                className="w-full border border-border rounded-md px-3 py-1.5 text-sm text-text-primary bg-surface placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent outline-none [color-scheme:light] dark:[color-scheme:dark]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="import-modalidade" className="block text-xs font-medium text-text-secondary mb-1">
              Modalidade de Contratação
            </label>
            <select
              id="import-modalidade"
              required
              value={form.codigoModalidadeContratacao}
              onChange={(e) => handleChange('codigoModalidadeContratacao', e.target.value)}
              className="w-full border border-border rounded-md px-3 py-1.5 text-sm text-text-primary bg-surface focus:ring-1 focus:ring-accent focus:border-accent outline-none"
            >
              <option value={6}>Pregão - Eletrônico</option>
              <option value={8}>Dispensa de Licitação</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="import-cnpj" className="block text-xs font-medium text-text-secondary mb-1">
                CNPJ do Órgão <span className="text-text-muted">(opcional)</span>
              </label>
              <input
                id="import-cnpj"
                type="text"
                value={form.cnpj ?? ''}
                onChange={(e) => handleChange('cnpj', e.target.value)}
                className="w-full border border-border rounded-md px-3 py-1.5 text-sm text-text-primary bg-surface placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent outline-none"
                placeholder="Apenas números"
              />
            </div>
            <div>
              <label htmlFor="import-unidade" className="block text-xs font-medium text-text-secondary mb-1">
                Código da Unidade <span className="text-text-muted">(opcional)</span>
              </label>
              <input
                id="import-unidade"
                type="text"
                value={form.codigoUnidade ?? ''}
                onChange={(e) => handleChange('codigoUnidade', e.target.value)}
                className="w-full border border-border rounded-md px-3 py-1.5 text-sm text-text-primary bg-surface placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="import-uf" className="block text-xs font-medium text-text-secondary mb-1">
                UF <span className="text-text-muted">(opcional)</span>
              </label>
              <input
                id="import-uf"
                type="text"
                value={form.uf ?? ''}
                onChange={(e) => handleChange('uf', e.target.value)}
                className="w-full border border-border rounded-md px-3 py-1.5 text-sm text-text-primary bg-surface placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent outline-none"
                placeholder="Ex: SP"
                maxLength={2}
              />
            </div>
            <div>
              <label htmlFor="import-modo-disputa" className="block text-xs font-medium text-text-secondary mb-1">
                Modo de Disputa <span className="text-text-muted">(opcional)</span>
              </label>
              <input
                id="import-modo-disputa"
                type="number"
                value={form.codigoModoDisputa ?? ''}
                onChange={(e) => handleChange('codigoModoDisputa', e.target.value)}
                className="w-full border border-border rounded-md px-3 py-1.5 text-sm text-text-primary bg-surface placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isImporting}
            className="bg-accent text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isImporting ? 'Importando...' : 'Importar'}
          </button>
        </form>
      </SectionCard>

      {error && <ResultBanner variant="error">{error}</ResultBanner>}

      {result && (
        <ResultBanner variant="success" className="py-3 space-y-1">
          <StatRow label="Total de contratos" value={result.totalContratos} />
          <StatRow label="Contratos ignorados" value={result.totalIgnorados} />
          <StatRow label="Páginas processadas" value={result.paginasProcessadas} />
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
