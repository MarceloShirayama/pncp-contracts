import { CaretDoubleLeft, CaretDoubleRight, X } from '@phosphor-icons/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { listContratos, searchUnidades } from '../api';
import type { Contrato, ListContratosParams, UnidadeResult } from '../types';

interface Props {
  onSelect: (c: Contrato) => void;
}

type SortField = 'anoCompra' | 'modalidadeNome' | 'dataPublicacaoPncp' | 'dataEncerramentoProposta';
type SortOrder = 'asc' | 'desc';

const SORTABLE_COLUMNS: { key: SortField; label: string }[] = [
  { key: 'anoCompra', label: 'Ano' },
  { key: 'modalidadeNome', label: 'Modalidade' },
  { key: 'dataPublicacaoPncp', label: 'Data Publicação' },
  { key: 'dataEncerramentoProposta', label: 'Encerramento' },
];

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100] as const;

function formatDate(date: string | null): string {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('pt-BR');
}

function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      <td className="px-4 py-2">
        <div className="w-4 h-4 bg-border rounded" />
      </td>
      <td className="px-4 py-2">
        <div className="h-3 bg-border rounded w-16" />
      </td>
      <td className="px-4 py-2">
        <div className="h-3 bg-border rounded w-40" />
      </td>
      <td className="px-4 py-2">
        <div className="h-3 bg-border rounded w-10" />
      </td>
      <td className="px-4 py-2">
        <div className="h-3 bg-border rounded w-20" />
      </td>
      <td className="px-4 py-2">
        <div className="h-3 bg-border rounded w-24" />
      </td>
      <td className="px-4 py-2">
        <div className="h-3 bg-border rounded w-24" />
      </td>
      <td className="px-4 py-2">
        <div className="h-3 bg-border rounded w-32" />
      </td>
    </tr>
  );
}

export default function ContractsList({ onSelect }: Props) {
  const [data, setData] = useState<Contrato[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [limite, setLimite] = useState(10);
  const [filters, setFilters] = useState<ListContratosParams>({});
  const [sortField, setSortField] = useState<SortField>('dataPublicacaoPncp');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const mountedRef = useRef(true);
  const unidadeRef = useRef<HTMLDivElement>(null);
  const [unidadeSearch, setUnidadeSearch] = useState('');
  const [unidadeResults, setUnidadeResults] = useState<UnidadeResult[]>([]);
  const [showUnidadeDropdown, setShowUnidadeDropdown] = useState(false);

  useEffect(() => {
    if (!unidadeSearch || filters.codigoUnidade) {
      if (!filters.codigoUnidade) setUnidadeResults([]);
      return;
    }
    const abortController = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const results = await searchUnidades(unidadeSearch, abortController.signal);
        if (mountedRef.current) setUnidadeResults(results);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      abortController.abort();
    };
  }, [unidadeSearch, filters.codigoUnidade]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (unidadeRef.current && !unidadeRef.current.contains(e.target as Node)) {
        setShowUnidadeDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const fetchData = useCallback(async (p: number, f: ListContratosParams, l: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await listContratos({ ...f, pagina: String(p), limite: String(l) });
      if (mountedRef.current) {
        setData(res.data);
        setTotal(res.total);
        setPagina(res.pagina);
      }
    } catch (err) {
      if (mountedRef.current) {
        setError(err instanceof Error ? err.message : 'Erro ao carregar contratos');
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

  const handleSort = (field: SortField) => {
    if (sortField === field && sortOrder === 'asc') {
      setSortField('dataPublicacaoPncp');
      setSortOrder('desc');
      const f = { ...filters };
      f.sortBy = undefined;
      f.sortOrder = undefined;
      setFilters(f);
      fetchData(1, f, limite);
      return;
    }
    const newOrder: SortOrder = sortField === field && sortOrder === 'desc' ? 'asc' : 'desc';
    setSortField(field);
    setSortOrder(newOrder);
    const f = { ...filters, sortBy: field, sortOrder: newOrder };
    setFilters(f);
    fetchData(1, f, limite);
  };

  const handleFilter = () => {
    setPagina(1);
    fetchData(1, filters, limite);
  };

  const handleClearFilters = () => {
    const cleared: ListContratosParams = {};
    setFilters(cleared);
    setSortField('dataPublicacaoPncp');
    setSortOrder('desc');
    setPagina(1);
    setUnidadeSearch('');
    setUnidadeResults([]);
    setShowUnidadeDropdown(false);
    fetchData(1, cleared, limite);
  };

  const selectUnidade = (u: UnidadeResult) => {
    setUnidadeSearch(`${u.codigoUnidade} - ${u.nomeUnidade}`);
    setShowUnidadeDropdown(false);
    setUnidadeResults([]);
    setFilters((p) => ({ ...p, codigoUnidade: u.codigoUnidade }));
  };

  const handleUnidadeInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setUnidadeSearch(v);
    if (filters.codigoUnidade) {
      setFilters((p) => {
        const next = { ...p };
        next.codigoUnidade = undefined;
        return next;
      });
    }
    setShowUnidadeDropdown(true);
  };

  const handlePageSizeChange = (size: number) => {
    setLimite(size);
    setPagina(1);
    fetchData(1, filters, size);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(data.map((c) => c.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectOne = (id: number, checked: boolean) => {
    const next = new Set(selectedIds);
    if (checked) next.add(id);
    else next.delete(id);
    setSelectedIds(next);
  };

  const totalPaginas = Math.max(1, Math.ceil(total / limite));

  const sortIndicator = (field: SortField) => {
    if (sortField !== field) return '';
    return sortOrder === 'asc' ? ' \u2191' : ' \u2193';
  };

  const allSelected = data.length > 0 && selectedIds.size === data.length;
  const startRecord = total === 0 ? 0 : (pagina - 1) * limite + 1;
  const endRecord = Math.min(pagina * limite, total);

  return (
    <div className="flex flex-col h-full">
      {/* Sticky filter bar */}
      <div className="sticky top-0 z-10 bg-surface-muted pb-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-text-primary">Contratos</h2>
        </div>

        <div className="bg-surface border border-border rounded-lg p-4">
          <div className="flex flex-wrap items-end gap-2">
            <div ref={unidadeRef} className="relative w-152">
              <label htmlFor="filter-unidade" className="block text-[11px] font-medium text-text-secondary mb-0.5">
                Unidade
              </label>
              <input
                id="filter-unidade"
                type="text"
                placeholder="Buscar por código ou nome..."
                value={unidadeSearch}
                onChange={handleUnidadeInputChange}
                onFocus={() => setShowUnidadeDropdown(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    if (showUnidadeDropdown && unidadeResults.length > 0) {
                      selectUnidade(unidadeResults[0]);
                    } else {
                      handleFilter();
                    }
                  }
                }}
                className="w-full border border-border rounded-md px-2.5 py-1.5 text-xs text-text-primary bg-surface placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent outline-none"
              />
              {filters.codigoUnidade && unidadeSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setUnidadeSearch('');
                    setFilters((p) => {
                      const next = { ...p };
                      next.codigoUnidade = undefined;
                      return next;
                    });
                  }}
                  className="absolute right-1.5 top-[22px] text-text-muted hover:text-text-primary"
                >
                  <X size={14} />
                </button>
              )}
              {showUnidadeDropdown && unidadeResults.length > 0 && (
                <div className="absolute z-20 top-full mt-0.5 left-0 right-0 bg-surface border border-border rounded-md shadow-lg max-h-48 overflow-y-auto text-xs">
                  {unidadeResults.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => selectUnidade(u)}
                      className="w-full text-left px-2.5 py-1.5 hover:bg-info-bg/50 cursor-pointer text-text-primary border-b border-border-light last:border-b-0"
                    >
                      <span className="font-medium">{u.codigoUnidade}</span>
                      {' - '}
                      <span>{u.nomeUnidade}</span>
                      <span className="text-text-muted ml-1">({u.orgaoRazaoSocial})</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="w-[130px]">
              <label
                htmlFor="filter-numero-compra"
                className="block text-[11px] font-medium text-text-secondary mb-0.5"
              >
                Nº Compra
              </label>
              <input
                id="filter-numero-compra"
                type="text"
                placeholder="Número"
                value={filters.numeroCompra ?? ''}
                onChange={(e) => setFilters((p) => ({ ...p, numeroCompra: e.target.value }))}
                onKeyDown={(e) => e.key === 'Enter' && handleFilter()}
                className="w-full border border-border rounded-md px-2.5 py-1.5 text-xs text-text-primary bg-surface placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent outline-none"
              />
            </div>
            <div className="w-36">
              <label
                htmlFor="filter-publicacao-inicio"
                className="block text-[11px] font-medium text-text-secondary mb-0.5"
              >
                Publicação Início
              </label>
              <input
                id="filter-publicacao-inicio"
                type="date"
                value={filters.dataPublicacaoInicio ?? ''}
                onChange={(e) => setFilters((p) => ({ ...p, dataPublicacaoInicio: e.target.value }))}
                className="w-full border border-border rounded-md px-2.5 py-1.5 text-xs text-text-primary bg-surface focus:ring-1 focus:ring-accent focus:border-accent outline-none [color-scheme:light] dark:[color-scheme:dark]"
              />
            </div>
            <div className="w-36">
              <label
                htmlFor="filter-publicacao-fim"
                className="block text-[11px] font-medium text-text-secondary mb-0.5"
              >
                Publicação Fim
              </label>
              <input
                id="filter-publicacao-fim"
                type="date"
                value={filters.dataPublicacaoFim ?? ''}
                onChange={(e) => setFilters((p) => ({ ...p, dataPublicacaoFim: e.target.value }))}
                className="w-full border border-border rounded-md px-2.5 py-1.5 text-xs text-text-primary bg-surface focus:ring-1 focus:ring-accent focus:border-accent outline-none [color-scheme:light] dark:[color-scheme:dark]"
              />
            </div>
            <div className="w-36">
              <label
                htmlFor="filter-encerramento-inicio"
                className="block text-[11px] font-medium text-text-secondary mb-0.5"
              >
                Encerramento Início
              </label>
              <input
                id="filter-encerramento-inicio"
                type="date"
                value={filters.dataEncerramentoInicio ?? ''}
                onChange={(e) => setFilters((p) => ({ ...p, dataEncerramentoInicio: e.target.value }))}
                className="w-full border border-border rounded-md px-2.5 py-1.5 text-xs text-text-primary bg-surface focus:ring-1 focus:ring-accent focus:border-accent outline-none [color-scheme:light] dark:[color-scheme:dark]"
              />
            </div>
            <div className="w-36">
              <label
                htmlFor="filter-encerramento-fim"
                className="block text-[11px] font-medium text-text-secondary mb-0.5"
              >
                Encerramento Fim
              </label>
              <input
                id="filter-encerramento-fim"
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

      {/* Error state */}
      {error && (
        <div className="bg-danger-bg border border-danger/20 text-danger rounded-lg px-4 py-2.5 text-xs mb-4">
          {error}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && data.length === 0 && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-sm text-text-muted">Nenhum contrato encontrado.</p>
          </div>
        </div>
      )}

      {/* Table */}
      {(loading || data.length > 0) && (
        <div className="bg-surface border border-border rounded-lg overflow-hidden flex flex-col">
          <div className="overflow-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="bg-surface-muted border-b border-border text-text-muted text-xs uppercase tracking-wider">
                  <th className="w-[3%] px-3 py-2 text-left">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="rounded border-border text-accent focus:ring-accent/30"
                    />
                  </th>
                  <th className="w-[8%] px-3 py-2 font-medium">Nº Compra</th>
                  <th className="w-[22%] px-3 py-2 font-medium">Órgão</th>
                  {SORTABLE_COLUMNS.map((col) => (
                    <th key={col.key} className="px-3 py-2 font-medium">
                      <button
                        type="button"
                        onClick={() => handleSort(col.key)}
                        className={`flex items-center gap-1 hover:text-text-primary transition-colors ${
                          sortField === col.key ? 'text-accent' : ''
                        }`}
                      >
                        {col.label}
                        <span className="text-text-muted text-[10px]">{sortIndicator(col.key) || '\u2195'}</span>
                      </button>
                    </th>
                  ))}
                  <th className="w-[14%] px-3 py-2 font-medium">Unidade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light">
                {loading
                  ? Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
                  : data.map((c, idx) => (
                      <tr
                        key={c.id}
                        onClick={() => onSelect(c)}
                        onKeyDown={(e) => e.key === 'Enter' && onSelect(c)}
                        tabIndex={0}
                        className={`cursor-pointer transition-colors ${
                          idx % 2 === 0 ? 'bg-surface' : 'bg-surface-muted/40'
                        } hover:bg-info-bg/50`}
                      >
                        <td className="px-3 py-1.5" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={selectedIds.has(c.id)}
                            onChange={(e) => handleSelectOne(c.id, e.target.checked)}
                            className="rounded border-border text-accent focus:ring-accent/30"
                          />
                        </td>
                        <td className="px-3 py-1.5 text-text-primary font-medium">{c.numeroCompra ?? '-'}</td>
                        <td
                          className="px-3 py-1.5 text-text-secondary truncate max-w-[200px]"
                          title={c.orgaoRazaoSocial}
                        >
                          {c.orgaoRazaoSocial}
                        </td>
                        <td className="px-3 py-1.5 text-text-primary">{c.anoCompra}</td>
                        <td className="px-3 py-1.5 text-text-secondary">{c.modalidadeNome}</td>
                        <td className="px-3 py-1.5 text-text-secondary whitespace-nowrap">
                          {formatDate(c.dataPublicacaoPncp)}
                        </td>
                        <td className="px-3 py-1.5 text-text-secondary whitespace-nowrap">
                          <span className="flex items-center gap-1.5">
                            {formatDate(c.dataEncerramentoProposta)}
                            {c.registroDePreco === 'Sim' && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-success-bg text-success">
                                SRP
                              </span>
                            )}
                          </span>
                        </td>
                        <td
                          className="px-3 py-1.5 text-text-secondary text-xs truncate max-w-[140px]"
                          title={`${c.codigoUnidade} - ${c.nomeUnidade}`}
                        >
                          {c.codigoUnidade} - {c.nomeUnidade}
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>

          {/* Footer pagination */}
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-border bg-surface-muted/40 text-xs text-text-muted">
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline">Registros por página:</span>
              <select
                value={limite}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                className="border border-border rounded-md px-2 py-1 text-xs bg-surface text-text-primary focus:ring-1 focus:ring-accent outline-none"
              >
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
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
                  title="Primeira página"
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
                  Próximo
                </button>
                <button
                  type="button"
                  disabled={pagina >= totalPaginas}
                  onClick={() => fetchData(totalPaginas, filters, limite)}
                  className="px-2 py-1 border border-border rounded-md hover:bg-surface hover:text-text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  title="Última página"
                >
                  <CaretDoubleRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile cards */}
      {!loading && data.length > 0 && (
        <div className="md:hidden mt-4 space-y-2">
          {data.map((c) => (
            <div
              key={c.id}
              onClick={() => onSelect(c)}
              onKeyDown={(e) => e.key === 'Enter' && onSelect(c)}
              className="bg-surface border border-border rounded-lg p-3 cursor-pointer hover:border-accent/40 transition-colors"
            >
              <div className="flex items-start justify-between mb-1.5">
                <div>
                  <span className="text-sm font-medium text-text-primary">{c.numeroCompra ?? '-'}</span>
                  <span className="text-text-muted ml-2 text-xs">{c.anoCompra}</span>
                </div>
              </div>
              <div className="text-xs text-text-muted space-y-0.5">
                <p>
                  <span className="text-text-secondary">Órgão:</span> {c.orgaoRazaoSocial}
                </p>
                <p>
                  <span className="text-text-secondary">Modalidade:</span> {c.modalidadeNome}
                </p>
                <p>
                  <span className="text-text-secondary">Publicação:</span> {formatDate(c.dataPublicacaoPncp)}
                </p>
                <p>
                  <span className="text-text-secondary">Encerramento:</span>{' '}
                  <span className="flex items-center gap-1">
                    {formatDate(c.dataEncerramentoProposta)}
                    {c.registroDePreco === 'Sim' && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-success-bg text-success">
                        SRP
                      </span>
                    )}
                  </span>
                </p>
                <p className="truncate">
                  <span className="text-text-secondary">Unidade:</span> {c.codigoUnidade} - {c.nomeUnidade}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
