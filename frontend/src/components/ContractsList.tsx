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
  const [limite] = useState(20);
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
      <h2 className="text-lg font-semibold mb-4">Contratos</h2>

      <div className="flex gap-3 mb-4 flex-wrap items-end">
        <div>
          <label htmlFor="filter-ano" className="block text-xs font-medium text-gray-600 mb-1">
            Ano
          </label>
          <input
            id="filter-ano"
            type="text"
            value={filters.ano ?? ''}
            onChange={(e) => setFilters((p) => ({ ...p, ano: e.target.value }))}
            className="border border-gray-300 rounded px-3 py-1.5 text-sm w-20"
          />
        </div>
        <div>
          <label htmlFor="filter-modalidade" className="block text-xs font-medium text-gray-600 mb-1">
            Modalidade
          </label>
          <input
            id="filter-modalidade"
            type="text"
            value={filters.modalidade ?? ''}
            onChange={(e) => setFilters((p) => ({ ...p, modalidade: e.target.value }))}
            className="border border-gray-300 rounded px-3 py-1.5 text-sm w-40"
          />
        </div>
        <div>
          <label htmlFor="filter-cnpj" className="block text-xs font-medium text-gray-600 mb-1">
            CNPJ Órgão
          </label>
          <input
            id="filter-cnpj"
            type="text"
            value={filters.orgaoCnpj ?? ''}
            onChange={(e) => setFilters((p) => ({ ...p, orgaoCnpj: e.target.value }))}
            className="border border-gray-300 rounded px-3 py-1.5 text-sm w-40"
          />
        </div>
        <div>
          <label htmlFor="filter-encerramento-inicio" className="block text-xs font-medium text-gray-600 mb-1">
            Encerramento Início
          </label>
          <input
            id="filter-encerramento-inicio"
            type="date"
            value={filters.dataEncerramentoInicio ?? ''}
            onChange={(e) => setFilters((p) => ({ ...p, dataEncerramentoInicio: e.target.value }))}
            className="border border-gray-300 rounded px-3 py-1.5 text-sm w-40"
          />
        </div>
        <div>
          <label htmlFor="filter-encerramento-fim" className="block text-xs font-medium text-gray-600 mb-1">
            Encerramento Fim
          </label>
          <input
            id="filter-encerramento-fim"
            type="date"
            value={filters.dataEncerramentoFim ?? ''}
            onChange={(e) => setFilters((p) => ({ ...p, dataEncerramentoFim: e.target.value }))}
            className="border border-gray-300 rounded px-3 py-1.5 text-sm w-40"
          />
        </div>
        <button
          type="button"
          onClick={handleFilter}
          className="bg-gray-700 text-white px-4 py-1.5 rounded text-sm hover:bg-gray-800"
        >
          Filtrar
        </button>
        <button
          type="button"
          onClick={handleClearFilters}
          className="bg-gray-200 text-gray-700 px-4 py-1.5 rounded text-sm hover:bg-gray-300"
        >
          Limpar Filtros
        </button>
      </div>

      {loading && <p className="text-sm text-gray-500">Carregando...</p>}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded px-4 py-3 text-sm mb-4">{error}</div>
      )}

      {!loading && !error && data.length === 0 && <p className="text-sm text-gray-500">Nenhum contrato encontrado.</p>}

      {data.length > 0 && (
        <>
          <div className="overflow-x-auto border border-gray-200 rounded">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 text-left">
                <tr>
                  <th className="px-4 py-2 font-medium text-gray-600">Nº Compra</th>
                  <th className="px-4 py-2 font-medium text-gray-600">Órgão</th>
                  {SORTABLE_COLUMNS.map((col) => (
                    <th key={col.key} className="px-4 py-2 font-medium text-gray-600 select-none">
                      <button
                        type="button"
                        onClick={() => handleSort(col.key)}
                        className="text-gray-600 font-medium cursor-pointer hover:text-gray-900"
                      >
                        {col.label}
                        {sortIndicator(col.key)}
                      </button>
                    </th>
                  ))}
                  <th className="px-4 py-2 font-medium text-gray-600">Registro Preço</th>
                  <th className="px-4 py-2 font-medium text-gray-600">Unidade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => onSelect(c)}
                    onKeyDown={(e) => e.key === 'Enter' && onSelect(c)}
                    tabIndex={0}
                    className="hover:bg-blue-50 cursor-pointer"
                  >
                    <td className="px-4 py-2">{c.numeroCompra ?? '-'}</td>
                    <td className="px-4 py-2">{c.orgaoRazaoSocial}</td>
                    <td className="px-4 py-2">{c.anoCompra}</td>
                    <td className="px-4 py-2">{c.modalidadeNome}</td>
                    <td className="px-4 py-2">{formatDate(c.dataPublicacaoPncp)}</td>
                    <td className="px-4 py-2">{formatDate(c.dataEncerramentoProposta)}</td>
                    <td className="px-4 py-2">{c.registroDePreco === 'Sim' ? 'Sim' : 'Não'}</td>
                    <td className="px-4 py-2">
                      {c.codigoUnidade} - {c.nomeUnidade}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
            <span>
              {total} contrato(s) — Página {pagina} de {totalPaginas}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={pagina <= 1}
                onClick={() => fetchData(pagina - 1, filters)}
                className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50"
              >
                Anterior
              </button>
              <button
                type="button"
                disabled={pagina >= totalPaginas}
                onClick={() => fetchData(pagina + 1, filters)}
                className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50"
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
