import { useCallback, useEffect, useMemo, useState } from 'react';
import { getContrato, updateItemObservacao, updateItemStatus } from '../api';
import type { Contrato, Item } from '../types';
import { STATUS_COMPRA_OPTIONS } from '../types';

interface Props {
  contrato: Contrato;
  onBack: () => void;
}

const ITENS_POR_PAGINA = 10;

function formatMoney(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatDate(date: string | null): string {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('pt-BR');
}

function buildPncpUrl(contrato: Contrato): string {
  return `https://pncp.gov.br/app/editais/${contrato.orgaoCnpj}/${contrato.anoCompra}/${contrato.sequencialCompra}`;
}

function getFornecedorDisplay(item: Item): { nome: string; ni: string } | null {
  if (item.fornecedor) {
    return { nome: item.fornecedor.razaoSocial, ni: item.fornecedor.ni };
  }
  return null;
}

export default function ContractDetail({ contrato, onBack }: Props) {
  const [itens, setItens] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagina, setPagina] = useState(1);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');

  const handleSave = useCallback(
    async (itemId: number) => {
      setItens((prev) => prev.map((i) => (i.id === itemId ? { ...i, observacoes: editValue } : i)));
      setEditingId(null);
      try {
        await updateItemObservacao(itemId, editValue);
      } catch {
        // silent
      }
    },
    [editValue],
  );

  const handleDelete = useCallback(async (itemId: number) => {
    setItens((prev) => prev.map((i) => (i.id === itemId ? { ...i, observacoes: '' } : i)));
    try {
      await updateItemObservacao(itemId, '');
    } catch {
      // silent
    }
  }, []);

  const startEditing = useCallback((item: Item) => {
    setEditingId(item.id);
    setEditValue(item.observacoes ?? '');
  }, []);

  const handleStatusChange = useCallback(async (itemId: number, newStatus: string) => {
    setItens((prev) => prev.map((i) => (i.id === itemId ? { ...i, statusCompra: newStatus } : i)));
    try {
      await updateItemStatus(itemId, newStatus);
    } catch {
      setItens((prev) => prev.map((i) => (i.id === itemId ? { ...i, statusCompra: i.statusCompra } : i)));
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setPagina(1);
    getContrato(contrato.id)
      .then((res) => setItens(res.itens))
      .catch((err) => setError(err instanceof Error ? err.message : 'Erro ao carregar detalhes'))
      .finally(() => setLoading(false));
  }, [contrato.id]);

  const totalPaginas = Math.max(1, Math.ceil(itens.length / ITENS_POR_PAGINA));
  const itensPagina = useMemo(
    () => itens.slice((pagina - 1) * ITENS_POR_PAGINA, pagina * ITENS_POR_PAGINA),
    [itens, pagina],
  );

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="text-sm text-blue-600 hover:text-blue-800 mb-3 inline-flex items-center gap-1 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Voltar para lista
      </button>

      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold text-gray-800">Detalhe do Contrato</h2>
        <a
          href={buildPncpUrl(contrato)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-blue-600 hover:text-blue-800 inline-flex items-center gap-1 transition-colors"
          title="Abrir contrato no PNCP"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
          Ver no PNCP
        </a>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-5 mb-4 text-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2">
          <div>
            <span className="text-gray-400">Órgão:</span>
            <p className="text-gray-800 font-medium">{contrato.orgaoRazaoSocial}</p>
          </div>
          <div>
            <span className="text-gray-400">Nº Compra:</span>
            <p className="text-gray-800 font-medium">{contrato.numeroCompra ?? '-'}</p>
          </div>
          <div>
            <span className="text-gray-400">Ano:</span>
            <p className="text-gray-800 font-medium">{contrato.anoCompra}</p>
          </div>
          <div>
            <span className="text-gray-400">Modalidade:</span>
            <p className="text-gray-800 font-medium">{contrato.modalidadeNome}</p>
          </div>
          <div>
            <span className="text-gray-400">Unidade:</span>
            <p className="text-gray-800 font-medium text-sm">
              {contrato.codigoUnidade} - {contrato.nomeUnidade}
            </p>
          </div>
          <div>
            <span className="text-gray-400">Modo Disputa:</span>
            <p className="text-gray-800 font-medium">{contrato.modoDisputaNome}</p>
          </div>
          <div>
            <span className="text-gray-400">Publicação PNCP:</span>
            <p className="text-gray-800 font-medium">{formatDate(contrato.dataPublicacaoPncp)}</p>
          </div>
          <div>
            <span className="text-gray-400">Abertura Proposta:</span>
            <p className="text-gray-800 font-medium">{formatDate(contrato.dataAberturaProposta)}</p>
          </div>
          <div>
            <span className="text-gray-400">Encerramento Proposta:</span>
            <p className="text-gray-800 font-medium flex items-center gap-2">
              {formatDate(contrato.dataEncerramentoProposta)}
              {contrato.registroDePreco === 'Sim' && (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                  Registro de Preços
                </span>
              )}
            </p>
          </div>
        </div>
      </div>

      <h3 className="text-md font-semibold text-gray-800 mb-3">Itens ({itens.length})</h3>

      {loading && (
        <div className="flex items-center justify-center py-8">
          <svg className="animate-spin h-6 w-6 text-blue-600" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span className="ml-2 text-sm text-gray-500">Carregando itens...</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">{error}</div>
      )}

      {!loading && !error && itens.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center text-sm text-gray-400">
          Nenhum item encontrado.
        </div>
      )}

      {itensPagina.length > 0 && (
        <>
          {/* Desktop table */}
          <div className="hidden lg:block bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full table-fixed text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="w-[5%] px-4 py-3 text-left font-medium text-gray-500 text-xs uppercase tracking-wider">
                      Item
                    </th>
                    <th className="w-[20%] px-4 py-3 text-left font-medium text-gray-500 text-xs uppercase tracking-wider">
                      Descrição
                    </th>
                    <th className="w-[5%] px-4 py-3 text-left font-medium text-gray-500 text-xs uppercase tracking-wider">
                      Qtd
                    </th>
                    <th className="w-[6%] px-4 py-3 text-left font-medium text-gray-500 text-xs uppercase tracking-wider">
                      Unid.
                    </th>
                    <th className="w-[9%] px-4 py-3 text-left font-medium text-gray-500 text-xs uppercase tracking-wider">
                      Val. Unit. Est.
                    </th>
                    <th className="w-[9%] px-4 py-3 text-left font-medium text-gray-500 text-xs uppercase tracking-wider">
                      Val. Total
                    </th>
                    <th className="w-[9%] px-4 py-3 text-left font-medium text-gray-500 text-xs uppercase tracking-wider">
                      Val. Unit. Hom.
                    </th>
                    <th className="w-[9%] px-4 py-3 text-left font-medium text-gray-500 text-xs uppercase tracking-wider">
                      Val. Total Hom.
                    </th>
                    <th className="w-[12%] px-4 py-3 text-left font-medium text-gray-500 text-xs uppercase tracking-wider">
                      Status
                    </th>
                    <th className="w-[10%] px-4 py-3 text-left font-medium text-gray-500 text-xs uppercase tracking-wider">
                      Fornecedor
                    </th>
                    <th className="w-[9%] px-4 py-3 text-left font-medium text-gray-500 text-xs uppercase tracking-wider">
                      Observações
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {itensPagina.map((item) => {
                    const fornecedor = getFornecedorDisplay(item);
                    return (
                      <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-gray-700">{item.item}</td>
                        <td
                          className="px-4 py-3 max-w-sm truncate text-ellipsis overflow-hidden whitespace-nowrap text-gray-600"
                          title={item.descricao}
                        >
                          {item.descricao}
                        </td>
                        <td className="px-4 py-3 text-gray-700">{item.quantidade}</td>
                        <td className="px-4 py-3 text-gray-600">{item.unidadeMedida}</td>
                        <td className="px-4 py-3 text-gray-700">{formatMoney(item.valorUnitarioEstimado)}</td>
                        <td className="px-4 py-3 text-gray-700">{formatMoney(item.valorTotal)}</td>
                        <td className="px-4 py-3 text-gray-700">
                          {item.valorUnitarioHomologado ? formatMoney(item.valorUnitarioHomologado) : '-'}
                        </td>
                        <td className="px-4 py-3 text-gray-700">
                          {item.valorTotalHomologado ? formatMoney(item.valorTotalHomologado) : '-'}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={item.statusCompra}
                            onChange={(e) => handleStatusChange(item.id, e.target.value)}
                            className="text-xs border border-gray-300 rounded px-2 bg-white text-gray-700 cursor-pointer focus:ring-2 focus:ring-blue-500 outline-none w-full h-full min-h-[32px] appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2020%2020%22%20fill%3D%22%23666%22%3E%3Cpath%20fill-rule%3D%22evenodd%22%20d%3D%22M5.293%207.293a1%201%200%20011.414%200L10%2010.586l3.293-3.293a1%201%200%20111.414%201.414l-4%204a1%201%200%2001-1.414%200l-4-4a1%201%200%20010-1.414z%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[length:14px] bg-[right_4px_center] pr-6"
                          >
                            {STATUS_COMPRA_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3 max-w-[200px] truncate text-gray-600" title={fornecedor?.nome ?? ''}>
                          {fornecedor?.nome ?? '-'}
                        </td>
                        <td className="px-4 py-3">
                          {editingId === item.id ? (
                            <div className="flex flex-col gap-1 min-w-[160px]">
                              <textarea
                                className="border border-gray-300 rounded-lg px-2 py-1 text-xs resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                rows={2}
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                placeholder="Adicionar observação..."
                              />
                              <div className="flex gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleSave(item.id)}
                                  className="text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition-colors"
                                >
                                  Salvar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingId(null)}
                                  className="text-xs bg-gray-200 text-gray-600 px-3 py-1 rounded hover:bg-gray-300 transition-colors"
                                >
                                  Cancelar
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-start gap-1">
                              <span
                                className="text-xs text-gray-600 flex-1 truncate min-w-0 leading-5"
                                title={item.observacoes ?? ''}
                              >
                                {item.observacoes || '-'}
                              </span>
                              <div className="flex flex-col gap-0.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => startEditing(item)}
                                  className="text-blue-600 hover:text-blue-800 transition-colors p-0.5 leading-none"
                                  title="Editar observação"
                                >
                                  <svg
                                    className="w-4 h-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                    aria-hidden="true"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5M18 3a2 2 0 012 2v0a2 2 0 01-2 2h0l-9 9-4 1 1-4 9-9a2 2 0 012-2z"
                                    />
                                  </svg>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(item.id)}
                                  className="text-red-500 hover:text-red-700 transition-colors p-0.5 leading-none"
                                  title="Deletar observação"
                                >
                                  <svg
                                    className="w-4 h-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                    aria-hidden="true"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                    />
                                  </svg>
                                </button>
                              </div>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="lg:hidden space-y-3">
            {itensPagina.map((item) => {
              const fornecedor = getFornecedorDisplay(item);
              return (
                <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                  <div className="flex items-start justify-between mb-2">
                    <span className="font-medium text-gray-800">Item {item.item}</span>
                    <select
                      value={item.statusCompra}
                      onChange={(e) => handleStatusChange(item.id, e.target.value)}
                      className="text-xs border border-gray-300 rounded px-2 bg-white text-gray-700 cursor-pointer focus:ring-2 focus:ring-blue-500 outline-none w-full h-full min-h-[32px] appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2020%2020%22%20fill%3D%22%23666%22%3E%3Cpath%20fill-rule%3D%22evenodd%22%20d%3D%22M5.293%207.293a1%201%200%20011.414%200L10%2010.586l3.293-3.293a1%201%200%20111.414%201.414l-4%204a1%201%200%2001-1.414%200l-4-4a1%201%200%20010-1.414z%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[length:14px] bg-[right_4px_center] pr-6"
                    >
                      {STATUS_COMPRA_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="text-sm text-gray-600 mb-2 line-clamp-2" title={item.descricao}>
                    {item.descricao}
                  </p>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-gray-500">
                    <span>
                      Qtd: <strong className="text-gray-700">{item.quantidade}</strong>
                    </span>
                    <span>
                      Unid.: <strong className="text-gray-700">{item.unidadeMedida}</strong>
                    </span>
                    <span>
                      Val. Unit. Est.:{' '}
                      <strong className="text-gray-700">{formatMoney(item.valorUnitarioEstimado)}</strong>
                    </span>
                    <span>
                      Val. Total: <strong className="text-gray-700">{formatMoney(item.valorTotal)}</strong>
                    </span>
                    <span>
                      Val. Unit. Hom.:{' '}
                      <strong className="text-gray-700">
                        {item.valorUnitarioHomologado ? formatMoney(item.valorUnitarioHomologado) : '-'}
                      </strong>
                    </span>
                    <span>
                      Val. Total Hom.:{' '}
                      <strong className="text-gray-700">
                        {item.valorTotalHomologado ? formatMoney(item.valorTotalHomologado) : '-'}
                      </strong>
                    </span>
                    <span className="col-span-2 truncate">
                      Fornecedor: <strong className="text-gray-700">{fornecedor?.nome ?? '-'}</strong>
                    </span>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    {editingId === item.id ? (
                      <div className="flex flex-col gap-1">
                        <textarea
                          className="border border-gray-300 rounded-lg px-2 py-1 text-xs resize-none focus:ring-2 focus:ring-blue-500 outline-none"
                          rows={2}
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          placeholder="Adicionar observação..."
                        />
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => handleSave(item.id)}
                            className="text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition-colors"
                          >
                            Salvar
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="text-xs bg-gray-200 text-gray-600 px-3 py-1 rounded hover:bg-gray-300 transition-colors"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">
                          Observação: <strong className="text-gray-700">{item.observacoes || '-'}</strong>
                        </span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => startEditing(item)}
                            className="text-blue-600 hover:text-blue-800 transition-colors p-1"
                            title="Editar observação"
                          >
                            <svg
                              className="w-5 h-5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              aria-hidden="true"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5M18 3a2 2 0 012 2v0a2 2 0 01-2 2h0l-9 9-4 1 1-4 9-9a2 2 0 012-2z"
                              />
                            </svg>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            className="text-red-500 hover:text-red-700 transition-colors p-1"
                            title="Deletar observação"
                          >
                            <svg
                              className="w-5 h-5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              aria-hidden="true"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {itens.length > ITENS_POR_PAGINA && (
            <div className="flex items-center justify-between mt-3 text-sm text-gray-500">
              <span>
                {itens.length} itens — Página {pagina} de {totalPaginas}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={pagina <= 1}
                  onClick={() => setPagina((p) => p - 1)}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Anterior
                </button>
                <button
                  type="button"
                  disabled={pagina >= totalPaginas}
                  onClick={() => setPagina((p) => p + 1)}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Próxima
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
