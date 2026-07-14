import { useEffect, useState } from 'react';
import { listContratos } from '../api';
import type { Contrato, ListContratosParams } from '../types';

interface Props {
  onSelect: (c: Contrato) => void;
}

export default function ContractsList({ onSelect }: Props) {
  const [data, setData] = useState<Contrato[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [limite] = useState(20);
  const [filters, setFilters] = useState<ListContratosParams>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async (p: number, f: ListContratosParams) => {
    setLoading(true);
    setError(null);
    try {
      const res = await listContratos({ ...f, pagina: String(p), limite: String(limite) });
      setData(res.data);
      setTotal(res.total);
      setPagina(res.pagina);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar contratos');
    } finally {
      setLoading(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: mount-only fetch
  useEffect(() => {
    fetchData(1, filters);
  }, []);

  const handleFilter = () => {
    setPagina(1);
    fetchData(1, filters);
  };

  const totalPaginas = Math.max(1, Math.ceil(total / limite));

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
        <button
          type="button"
          onClick={handleFilter}
          className="bg-gray-700 text-white px-4 py-1.5 rounded text-sm hover:bg-gray-800"
        >
          Filtrar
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
                  <th className="px-4 py-2 font-medium text-gray-600">Ano</th>
                  <th className="px-4 py-2 font-medium text-gray-600">Modalidade</th>
                  <th className="px-4 py-2 font-medium text-gray-600">Modo Disputa</th>
                  <th className="px-4 py-2 font-medium text-gray-600">Registro Preço</th>
                  <th className="px-4 py-2 font-medium text-gray-600">Encerramento</th>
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
                    <td className="px-4 py-2">{c.anoCompra}</td>
                    <td className="px-4 py-2">{c.modalidadeNome}</td>
                    <td className="px-4 py-2">{c.modoDisputaNome}</td>
                    <td className="px-4 py-2">{c.registroDePreco === 'Sim' ? 'Sim' : 'Não'}</td>
                    <td className="px-4 py-2">
                      {c.dataEncerramentoProposta
                        ? new Date(c.dataEncerramentoProposta).toLocaleDateString('pt-BR')
                        : '-'}
                    </td>
                    <td className="px-4 py-2">{c.unidadeId}</td>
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
