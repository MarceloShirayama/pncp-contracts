import { CaretDoubleLeft, CaretDoubleRight } from '@phosphor-icons/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { listItens } from '../api';
import type { ItemRow, ListItensParams } from '../types';
import { STATUS_COMPRA_OPTIONS } from '../types';

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100] as const;

const STATUS_STYLES: Record<string, string> = {
  HABILITADO: 'bg-success-bg text-success',
  HOMOLOGADO: 'bg-success-bg text-success',
  EM_ANALISE: 'bg-warning-bg text-warning',
  PROPOSTA: 'bg-info-bg text-info',
  PROPOSTA_ACEITA: 'bg-info-bg text-info',
  DISPUTA: 'bg-warning-bg text-warning',
  EM_ENTREGA: 'bg-info-bg text-info',
  EM_PAGTO: 'bg-info-bg text-info',
  PAGO: 'bg-success-bg text-success',
  NAO_GANHAMOS: 'bg-danger-bg text-danger',
  NAO_PARTICIPAMOS: 'bg-surface-muted text-text-muted',
  EM_RECURSO: 'bg-danger-bg text-danger',
};

const STATUS_LABELS: Record<string, string> = Object.fromEntries(
  STATUS_COMPRA_OPTIONS.map((o) => [o.value, o.label]),
);

function formatDate(date: string | null): string {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('pt-BR');
}

function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      <td className="px-3 py-2"><div className="h-3 bg-border rounded w-6" /></td>
      <td className="px-3 py-2"><div className="h-3 bg-border rounded w-48" /></td>
      <td className="px-3 py-2"><div className="h-3 bg-border rounded w-20" /></td>
      <td className="px-3 py-2"><div className="h-3 bg-border rounded w-20" /></td>
      <td className="px-3 py-2"><div className="h-3 bg-border rounded w-8" /></td>
      <td className="px-3 py-2"><div className="h-3 bg-border rounded w-6" /></td>
      <td className="px-3 py-2"><div className="h-3 bg-border rounded w-24" /></td>
      <td className="px-3 py-2"><div className="h-3 bg-border rounded w-16" /></td>
      <td className="px-3 py-2"><div className="h-3 bg-border rounded w-32" /></td>
      <td className="px-3 py-2"><div className="h-3 bg-border rounded w-24" /></td>
      <td className="px-3 py-2"><div className="h-3 bg-border rounded w-24" /></td>
    </tr>
  );
}

export default function ItensList({ onViewContrato, onSelectItem }: {
  onViewContrato?: (contratoId: number) => void;
  onSelectItem?: (item: ItemRow) => void;
}) {
  const [data, setData] = useState<ItemRow[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [limite, setLimite] = useState(10);
  const [filters, setFilters] = useState<ListItensParams>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  const fetchData = useCallback(async (p: number, f: ListItensParams, l: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await listItens({ ...f, pagina: String(p), limite: String(l) });
      if (mountedRef.current) {
        setData(res.data);
        setTotal(res.total);
        setPagina(res.pagina);
      }
    } catch (err) {
      if (mountedRef.current) {
        setError(err instanceof Error ? err.message : 'Erro ao carregar itens');
      }
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    fetchData(1, filters, limite);
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const handleFilter = () => {
    setPagina(1);
    fetchData(1, filters, limite);
  };

  const handleClearFilters = () => {
    setFilters({});
    setPagina(1);
    fetchData(1, {}, limite);
  };

  const handlePageSizeChange = (size: number) => {
    setLimite(size);
    setPagina(1);
    fetchData(1, filters, size);
  };

  const totalPaginas = Math.max(1, Math.ceil(total / limite));
  const startRecord = total === 0 ? 0 : (pagina - 1) * limite + 1;
  const endRecord = Math.min(pagina * limite, total);

  return (
    <div className="flex flex-col h-full">
      <div className="sticky top-0 z-10 bg-surface-muted pb-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-text-primary">Itens</h2>
        </div>

        <div className="bg-surface border border-border rounded-lg p-4">
          <div className="flex flex-wrap items-end gap-2">
            <div className="w-72">
              <label htmlFor="filter-descricao" className="block text-[11px] font-medium text-text-secondary mb-0.5">
                Descricao
              </label>
              <input
                id="filter-descricao"
                type="text"
                placeholder="Buscar por descricao..."
                value={filters.descricao ?? ''}
                onChange={(e) => setFilters((p) => ({ ...p, descricao: e.target.value }))}
                onKeyDown={(e) => e.key === 'Enter' && handleFilter()}
                className="w-full border border-border rounded-md px-2.5 py-1.5 text-xs text-text-primary bg-surface placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent outline-none"
              />
            </div>
            <div className="w-44">
              <label htmlFor="filter-status" className="block text-[11px] font-medium text-text-secondary mb-0.5">
                Status
              </label>
              <select
                id="filter-status"
                value={filters.statusCompra ?? ''}
                onChange={(e) => setFilters((p) => ({ ...p, statusCompra: e.target.value }))}
                className="w-full border border-border rounded-md px-2.5 py-1.5 text-xs text-text-primary bg-surface focus:ring-1 focus:ring-accent focus:border-accent outline-none"
              >
                <option value="">Todos</option>
                {STATUS_COMPRA_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div className="w-32">
              <label htmlFor="filter-fornecedor" className="block text-[11px] font-medium text-text-secondary mb-0.5">
                Resultado
              </label>
              <select
                id="filter-fornecedor"
                value={filters.fornecedorVinculado ?? ''}
                onChange={(e) => setFilters((p) => ({ ...p, fornecedorVinculado: e.target.value }))}
                className="w-full border border-border rounded-md px-2.5 py-1.5 text-xs text-text-primary bg-surface focus:ring-1 focus:ring-accent focus:border-accent outline-none"
              >
                <option value="">Todos</option>
                <option value="true">Tem</option>
                <option value="false">Nao tem</option>
              </select>
            </div>
            <div className="w-36">
              <label htmlFor="filter-pub-inicio" className="block text-[11px] font-medium text-text-secondary mb-0.5">
                Publicacao Inicio
              </label>
              <input
                id="filter-pub-inicio"
                type="date"
                value={filters.dataPublicacaoInicio ?? ''}
                onChange={(e) => setFilters((p) => ({ ...p, dataPublicacaoInicio: e.target.value }))}
                className="w-full border border-border rounded-md px-2.5 py-1.5 text-xs text-text-primary bg-surface focus:ring-1 focus:ring-accent focus:border-accent outline-none [color-scheme:light] dark:[color-scheme:dark]"
              />
            </div>
            <div className="w-36">
              <label htmlFor="filter-pub-fim" className="block text-[11px] font-medium text-text-secondary mb-0.5">
                Publicacao Fim
              </label>
              <input
                id="filter-pub-fim"
                type="date"
                value={filters.dataPublicacaoFim ?? ''}
                onChange={(e) => setFilters((p) => ({ ...p, dataPublicacaoFim: e.target.value }))}
                className="w-full border border-border rounded-md px-2.5 py-1.5 text-xs text-text-primary bg-surface focus:ring-1 focus:ring-accent focus:border-accent outline-none [color-scheme:light] dark:[color-scheme:dark]"
              />
            </div>
            <div className="w-36">
              <label htmlFor="filter-enc-inicio" className="block text-[11px] font-medium text-text-secondary mb-0.5">
                Encerramento Inicio
              </label>
              <input
                id="filter-enc-inicio"
                type="date"
                value={filters.dataEncerramentoInicio ?? ''}
                onChange={(e) => setFilters((p) => ({ ...p, dataEncerramentoInicio: e.target.value }))}
                className="w-full border border-border rounded-md px-2.5 py-1.5 text-xs text-text-primary bg-surface focus:ring-1 focus:ring-accent focus:border-accent outline-none [color-scheme:light] dark:[color-scheme:dark]"
              />
            </div>
            <div className="w-36">
              <label htmlFor="filter-enc-fim" className="block text-[11px] font-medium text-text-secondary mb-0.5">
                Encerramento Fim
              </label>
              <input
                id="filter-enc-fim"
                type="date"
                value={filters.dataEncerramentoFim ?? ''}
                onChange={(e) => setFilters((p) => ({ ...p, dataEncerramentoFim: e.target.value }))}
                className="w-full border border-border rounded-md px-2.5 py-1.5 text-xs text-text-primary bg-surface focus:ring-1 focus:ring-accent focus:border-accent outline-none [color-scheme:light] dark:[color-scheme:dark]"
              />
            </div>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={handleFilter}
                className="bg-accent text-white px-3 py-1.5 rounded-md text-xs font-medium hover:bg-accent-hover transition-colors"
              >
                Filtrar
              </button>
              <button
                type="button"
                onClick={handleClearFilters}
                className="border border-border text-text-muted px-3 py-1.5 rounded-md text-xs hover:bg-surface-muted hover:text-text-primary transition-colors"
              >
                Limpar
              </button>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-danger-bg border border-danger/20 text-danger rounded-lg px-4 py-2.5 text-xs mb-4">
          {error}
        </div>
      )}

      {!loading && !error && data.length === 0 && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-sm text-text-muted">Nenhum item encontrado.</p>
          </div>
        </div>
      )}

      {(loading || data.length > 0) && (
        <div className="bg-surface border border-border rounded-lg overflow-hidden flex flex-col">
          <div className="overflow-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="bg-surface-muted border-b border-border text-text-muted text-xs uppercase tracking-wider">
                  <th className="px-3 py-2 text-left font-medium w-[4%]">#</th>
                  <th className="px-3 py-2 text-left font-medium w-[18%]">Descricao</th>
                  <th className="px-3 py-2 text-left font-medium w-[11%]">Status</th>
                  <th className="px-3 py-2 text-left font-medium w-[10%]">Valor Unit.</th>
                  <th className="px-3 py-2 text-left font-medium w-[6%]">Qtd</th>
                  <th className="px-3 py-2 text-left font-medium w-[5%]">UM</th>
                  <th className="px-3 py-2 text-left font-medium w-[10%]">Valor Total</th>
                  <th className="px-3 py-2 text-left font-medium w-[8%]">N Compra</th>
                  <th className="px-3 py-2 text-left font-medium w-[14%]">Unidade</th>
                  <th className="px-3 py-2 text-left font-medium w-[10%]">Publicacao</th>
                  <th className="px-3 py-2 text-left font-medium w-[10%]">Encerramento</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light">
                {loading
                  ? Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
                  : data.map((item, idx) => (
                      <tr
                        key={item.id}
                        className={`transition-colors ${
                          idx % 2 === 0 ? 'bg-surface' : 'bg-surface-muted/40'
                        } ${
                          !item.fornecedorId ? 'bg-warning-bg/[0.04]' : ''
                        }`}
                      >
                        <td className={`px-3 py-1.5 text-xs border-l-[3px] ${
                          !item.fornecedorId ? 'border-warning' : 'border-transparent'
                        }`}>
                          <button
                            type="button"
                            onClick={() => onSelectItem?.(item)}
                            className="text-accent hover:text-accent-hover hover:underline transition-colors text-left"
                          >
                            {item.item}
                          </button>
                        </td>
                        <td className="px-3 py-1.5 text-text-primary max-w-[200px] truncate" title={item.descricao}>
                          {item.descricao}
                        </td>
                        <td className="px-3 py-1.5">
                          <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium ${STATUS_STYLES[item.statusCompra] ?? 'bg-surface-muted text-text-muted'}`}>
                            {STATUS_LABELS[item.statusCompra] ?? item.statusCompra}
                          </span>
                        </td>
                        <td className="px-3 py-1.5 text-text-primary tabular-nums font-medium">
                          {formatCurrency(item.valorUnitarioEstimado)}
                        </td>
                        <td className="px-3 py-1.5 text-text-primary tabular-nums text-xs">
                          {item.quantidade}
                        </td>
                        <td className="px-3 py-1.5 text-text-muted text-xs">
                          {item.unidadeMedida}
                        </td>
                        <td className="px-3 py-1.5 text-text-primary font-medium tabular-nums">
                          {formatCurrency(item.valorTotal)}
                        </td>
                        <td className="px-3 py-1.5 text-xs">
                          <button
                            type="button"
                            onClick={() => onViewContrato?.(item.contratoId)}
                            className="text-accent hover:text-accent-hover hover:underline transition-colors text-left"
                          >
                            {item.contrato.numeroCompra ?? '-'}
                          </button>
                        </td>
                        <td className="px-3 py-1.5 text-text-secondary text-xs truncate max-w-[140px]" title={`${item.contrato.unidade.codigoUnidade} - ${item.contrato.unidade.nomeUnidade}`}>
                          {item.contrato.unidade.codigoUnidade} - {item.contrato.unidade.nomeUnidade}
                        </td>
                        <td className="px-3 py-1.5 text-text-secondary text-xs whitespace-nowrap">
                          {formatDate(item.contrato.dataPublicacaoPncp)}
                        </td>
                        <td className="px-3 py-1.5 text-text-secondary text-xs whitespace-nowrap">
                          {formatDate(item.contrato.dataEncerramentoProposta)}
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between px-4 py-2.5 border-t border-border bg-surface-muted/40 text-xs text-text-muted">
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline">Registros por pagina:</span>
              <select
                value={limite}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                className="border border-border rounded-md px-2 py-1 text-xs bg-surface text-text-primary focus:ring-1 focus:ring-accent outline-none"
              >
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline">
                Mostrando {startRecord} a {endRecord} de {total} registros
              </span>
              <span className="sm:hidden">
                {pagina}/{totalPaginas}
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  disabled={pagina <= 1}
                  onClick={() => fetchData(1, filters, limite)}
                  className="px-2 py-1 border border-border rounded-md hover:bg-surface hover:text-text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  title="Primeira pagina"
                >
                  <CaretDoubleLeft size={14} />
                </button>
                <button
                  type="button"
                  disabled={pagina <= 1}
                  onClick={() => fetchData(pagina - 1, filters, limite)}
                  className="px-2 py-1 border border-border rounded-md hover:bg-surface hover:text-text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Anterior
                </button>
                <button
                  type="button"
                  disabled={pagina >= totalPaginas}
                  onClick={() => fetchData(pagina + 1, filters, limite)}
                  className="px-2 py-1 border border-border rounded-md hover:bg-surface hover:text-text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Proximo
                </button>
                <button
                  type="button"
                  disabled={pagina >= totalPaginas}
                  onClick={() => fetchData(totalPaginas, filters, limite)}
                  className="px-2 py-1 border border-border rounded-md hover:bg-surface hover:text-text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  title="Ultima pagina"
                >
                  <CaretDoubleRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {!loading && data.length > 0 && (
        <div className="md:hidden mt-4 space-y-2">
          {data.map((item) => (
            <div
              key={item.id}
              className="bg-surface border border-border rounded-lg p-3"
            >
              <div className="flex items-start justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-text-muted">#{item.item}</span>
                  <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium ${STATUS_STYLES[item.statusCompra] ?? 'bg-surface-muted text-text-muted'}`}>
                    {STATUS_LABELS[item.statusCompra] ?? item.statusCompra}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-text-primary tabular-nums">
                    {formatCurrency(item.valorTotal)}
                  </p>
                  <p className="text-[10px] text-text-muted tabular-nums">
                    {item.quantidade}x {item.unidadeMedida} {formatCurrency(item.valorUnitarioEstimado)}
                  </p>
                </div>
              </div>
              <p className="text-sm text-text-primary mb-1.5 line-clamp-2">{item.descricao}</p>
              <div className="text-xs text-text-muted space-y-0.5">
                <p><span className="text-text-secondary">N Compra:</span>{' '}
                  <button
                    type="button"
                    onClick={() => onViewContrato?.(item.contratoId)}
                    className="text-accent hover:text-accent-hover hover:underline transition-colors"
                  >
                    {item.contrato.numeroCompra ?? '-'}
                  </button>
                </p>
                <p><span className="text-text-secondary">Unidade:</span> {item.contrato.unidade.codigoUnidade} - {item.contrato.unidade.nomeUnidade}</p>
                <p><span className="text-text-secondary">Publicacao:</span> {formatDate(item.contrato.dataPublicacaoPncp)}</p>
                <p><span className="text-text-secondary">Encerramento:</span> {formatDate(item.contrato.dataEncerramentoProposta)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
