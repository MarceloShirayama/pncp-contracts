import { useState } from 'react';
import { fetchContratacoes } from '../api';
import type { FetchContratacoesParams, FetchContratacoesResult } from '../types';

export default function ImportSection() {
  const [form, setForm] = useState<FetchContratacoesParams>({
    dataInicial: '',
    dataFinal: '',
    codigoModalidadeContratacao: 6,
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FetchContratacoesResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progressCurrent, setProgressCurrent] = useState(0);
  const [progressTotal, setProgressTotal] = useState(0);

  const handleChange = (field: keyof FetchContratacoesParams, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: field === 'codigoModalidadeContratacao' ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    setProgressCurrent(0);
    setProgressTotal(0);
    try {
      const res = await fetchContratacoes(form, (current: number, total: number) => {
        if (total > 0) setProgressTotal(total);
        if (current > 0) setProgressCurrent(current);
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  const progressText =
    progressTotal > 0
      ? `Importando contratação ${progressCurrent} de ${progressTotal}`
      : progressCurrent > 0
        ? `Importando contratação ${progressCurrent}...`
        : 'Iniciando importação...';

  return (
    <div className="max-w-2xl">
      <h2 className="text-base font-semibold text-text-primary mb-4">Importar Contratações do PNCP</h2>

      <div className="bg-surface border border-border rounded-lg p-4 sm:p-5">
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
            disabled={loading}
            className="bg-accent text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Importando...' : 'Importar'}
          </button>
        </form>
      </div>

      {loading && (
        <div className="mt-4 bg-info-bg border border-info/20 text-info rounded-lg px-4 py-3 text-sm">
          <div className="flex items-center gap-2">
            <svg className="animate-spin h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <span>{progressText}</span>
          </div>
          {progressTotal > 0 && (
            <div className="mt-2 w-full bg-info/20 rounded-full h-1.5">
              <div
                className="bg-info h-1.5 rounded-full transition-all"
                style={{ width: `${Math.round((progressCurrent / progressTotal) * 100)}%` }}
              />
            </div>
          )}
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
            Total de contratos: <strong>{result.totalContratos}</strong>
          </p>
          <p>
            Contratos ignorados: <strong>{result.totalIgnorados}</strong>
          </p>
          <p>
            Páginas processadas: <strong>{result.paginasProcessadas}</strong>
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
