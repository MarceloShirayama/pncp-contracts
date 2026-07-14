import { useEffect, useRef, useState } from 'react';
import { listContratos } from '../api';
import type { Contrato, ListContratosParams } from '../types';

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

function formatDate(date: string | null): string {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('pt-BR');
}

export default function ContractsList({ onSelect }: Props) {
  const [data, setData] = useState<Contrato[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [limite] = useState(10);
  const [filters, setFilters] = useState<ListContratosParams>({});
  const [sortField, setSortField] = useState<SortField>('dataPublicacaoPncp');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  const fetchData = async (p: number, f: ListContratosParams) => {
    setLoading(true);
    setError(null);
    try {
      const res = await listContratos({ ...f, pagina: String(p), limite: String(limite) });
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
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: mount-only fetch
  useEffect(() => {
    mountedRef.current = true;
    fetchData(1, filters);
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
      fetchData(1, f);
      return;
    }
    const newOrder: SortOrder = sortField === field && sortOrder === 'desc' ? 'asc' : 'desc';
    setSortField(field);
    setSortOrder(newOrder);
    const f = { ...filters, sortBy: field, sortOrder: newOrder };
    setFilters(f);
    fetchData(1, f);
  };

  const handleFilter = () => {
    setPagina(1);
    fetchData(1, filters);
  };

  const handleClearFilters = () => {
    const cleared: ListContratosParams = {};
    setFilters(cleared);
    setSortField('dataPublicacaoPncp');
    setSortOrder('desc');
    setPagina(1);
    fetchData(1, cleared);
  };

  const totalPaginas = Math.max(1, Math.ceil(total / limite));

  const sortIndicator = (field: SortField) => {
    if (sortField !== field) return ' \u2195';
    return sortOrder === 'asc' ? ' \u2191' : ' \u2193';
  };

  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Contratos</h2>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 mb-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div>
            <label htmlFor="filter-ano" className="block text-xs font-medium text-gray-500 mb-1">
              Ano
            </label>
            <input
              id="filter-ano"
              type="text"
              value={filters.ano ?? ''}
              onChange={(e) => setFilters((p) => ({ ...p, ano: e.target.value }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
          <div>
            <label htmlFor="filter-modalidade" className="block text-xs font-medium text-gray-500 mb-1">
              Modalidade
            </label>
            <input
              id="filter-modalidade"
              type="text"
              value={filters.modalidade ?? ''}
              onChange={(e) => setFilters((p) => ({ ...p, modalidade: e.target.value }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
          <div>
            <label htmlFor="filter-cnpj" className="block text-xs font-medium text-gray-500 mb-1">
              CNPJ Órgão
            </label>
            <input
              id="filter-cnpj"
              type="text"
              value={filters.orgaoCnpj ?? ''}
              onChange={(e) => setFilters((p) => ({ ...p, orgaoCnpj: e.target.value }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
          <div>
            <label htmlFor="filter-encerramento-inicio" className="block text-xs font-medium text-gray-500 mb-1">
              Encerramento Início
            </label>
            <input
              id="filter-encerramento-inicio"
              type="date"
              value={filters.dataEncerramentoInicio ?? ''}
              onChange={(e) => setFilters((p) => ({ ...p, dataEncerramentoInicio: e.target.value }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
          <div>
            <label htmlFor="filter-encerramento-fim" className="block text-xs font-medium text-gray-500 mb-1">
              Encerramento Fim
            </label>
            <input
              id="filter-encerramento-fim"
              type="date"
              value={filters.dataEncerramentoFim ?? ''}
              onChange={(e) => setFilters((p) => ({ ...p, dataEncerramentoFim: e.target.value }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
          <div className="flex items-end gap-2">
            <button
              type="button"
              onClick={handleFilter}
              className="bg-gray-700 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-gray-800 transition-colors"
            >
              Filtrar
            </button>
            <button
              type="button"
              onClick={handleClearFilters}
              className="bg-gray-200 text-gray-600 px-4 py-1.5 rounded-lg text-sm hover:bg-gray-300 transition-colors"
            >
              Limpar
            </button>
          </div>
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12">
          <svg className="animate-spin h-6 w-6 text-blue-600" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span className="ml-2 text-sm text-gray-500">Carregando...</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-4">{error}</div>
      )}

      {!loading && !error && data.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center text-sm text-gray-400">
          Nenhum contrato encontrado.
        </div>
      )}

      {data.length > 0 && (
        <>
          {/* Desktop table */}
          <div className="hidden md:block bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-4 py-3 text-left font-medium text-gray-500 text-xs uppercase tracking-wider">
                      Nº Compra
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-gray-500 text-xs uppercase tracking-wider">
                      Órgão
                    </th>
                    {SORTABLE_COLUMNS.map((col) => (
                      <th
                        key={col.key}
                        className="px-4 py-3 text-left font-medium text-gray-500 text-xs uppercase tracking-wider"
                      >
                        <button
                          type="button"
                          onClick={() => handleSort(col.key)}
                          className="text-gray-500 font-medium hover:text-gray-700 transition-colors"
                        >
                          {col.label}
                          {sortIndicator(col.key)}
                        </button>
                      </th>
                    ))}
                    <th className="px-4 py-3 text-left font-medium text-gray-500 text-xs uppercase tracking-wider">
                      SRP
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-gray-500 text-xs uppercase tracking-wider">
                      Unidade
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.map((c) => (
                    <tr
                      key={c.id}
                      onClick={() => onSelect(c)}
                      onKeyDown={(e) => e.key === 'Enter' && onSelect(c)}
                      tabIndex={0}
                      className="hover:bg-blue-50 cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-3 text-gray-800">{c.numeroCompra ?? '-'}</td>
                      <td className="px-4 py-3 text-gray-600 max-w-[200px] truncate" title={c.orgaoRazaoSocial}>
                        {c.orgaoRazaoSocial}
                      </td>
                      <td className="px-4 py-3 text-gray-800">{c.anoCompra}</td>
                      <td className="px-4 py-3 text-gray-600">{c.modalidadeNome}</td>
                      <td className="px-4 py-3 text-gray-600">{formatDate(c.dataPublicacaoPncp)}</td>
                      <td className="px-4 py-3 text-gray-600">{formatDate(c.dataEncerramentoProposta)}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${c.registroDePreco === 'Sim' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}
                        >
                          {c.registroDePreco === 'Sim' ? 'Sim' : 'Não'}
                        </span>
                      </td>
                      <td
                        className="px-4 py-3 text-gray-600 text-xs max-w-[150px] truncate"
                        title={`${c.codigoUnidade} - ${c.nomeUnidade}`}
                      >
                        {c.codigoUnidade} - {c.nomeUnidade}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {data.map((c) => (
              <div
                key={c.id}
                onClick={() => onSelect(c)}
                onKeyDown={(e) => e.key === 'Enter' && onSelect(c)}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 cursor-pointer hover:border-blue-300 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <span className="font-medium text-gray-800">{c.numeroCompra ?? '-'}</span>
                    <span className="text-gray-400 ml-2 text-xs">{c.anoCompra}</span>
                  </div>
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${c.registroDePreco === 'Sim' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}
                  >
                    SRP {c.registroDePreco === 'Sim' ? 'Sim' : 'Não'}
                  </span>
                </div>
                <div className="text-xs text-gray-500 space-y-0.5">
                  <p>
                    <span className="text-gray-400">Órgão:</span> {c.orgaoRazaoSocial}
                  </p>
                  <p>
                    <span className="text-gray-400">Modalidade:</span> {c.modalidadeNome}
                  </p>
                  <p>
                    <span className="text-gray-400">Publicação:</span> {formatDate(c.dataPublicacaoPncp)}
                  </p>
                  <p>
                    <span className="text-gray-400">Encerramento:</span> {formatDate(c.dataEncerramentoProposta)}
                  </p>
                  <p className="truncate">
                    <span className="text-gray-400">Unidade:</span> {c.codigoUnidade} - {c.nomeUnidade}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
            <span>
              <strong className="text-gray-700">{total}</strong> contrato(s) — Página {pagina} de {totalPaginas}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={pagina <= 1}
                onClick={() => fetchData(pagina - 1, filters)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Anterior
              </button>
              <button
                type="button"
                disabled={pagina >= totalPaginas}
                onClick={() => fetchData(pagina + 1, filters)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Próxima
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
