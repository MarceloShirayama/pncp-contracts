import { useCallback, useEffect, useMemo, useState } from 'react';
import { getContrato, updateItemObservacao } from '../api';
import type { Contrato, Item } from '../types';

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
      <button type="button" onClick={onBack} className="text-sm text-blue-600 hover:underline mb-3 inline-block">
        &larr; Voltar para lista
      </button>

      <h2 className="text-lg font-semibold mb-3">Detalhe do Contrato</h2>

      <div className="bg-white border border-gray-200 rounded p-3 mb-4 text-xs space-y-1">
        <p>
          <span className="font-medium text-gray-600">Órgão:</span> {contrato.orgaoRazaoSocial}
          {' | '}
          <span className="font-medium text-gray-600">Nº Compra:</span> {contrato.numeroCompra ?? '-'}
          {' | '}
          <span className="font-medium text-gray-600">Ano:</span> {contrato.anoCompra}
          {' | '}
          <span className="font-medium text-gray-600">Modalidade:</span> {contrato.modalidadeNome}
        </p>
        <p>
          <span className="font-medium text-gray-600">Unidade:</span> {contrato.codigoUnidade} - {contrato.nomeUnidade}
          {' | '}
          <span className="font-medium text-gray-600">Modo Disputa:</span> {contrato.modoDisputaNome}
          {' | '}
          <span className="font-medium text-gray-600">Registro de Preço:</span>{' '}
          {contrato.registroDePreco === 'Sim' ? 'Sim' : 'Não'}
        </p>
        <p>
          <span className="font-medium text-gray-600">Publicação PNCP:</span> {formatDate(contrato.dataPublicacaoPncp)}
          {' | '}
          <span className="font-medium text-gray-600">Abertura Proposta:</span>{' '}
          {formatDate(contrato.dataAberturaProposta)}
          {' | '}
          <span className="font-medium text-gray-600">Encerramento Proposta:</span>{' '}
          {formatDate(contrato.dataEncerramentoProposta)}
        </p>
      </div>

      <h3 className="text-md font-semibold mb-3">Itens ({itens.length})</h3>

      {loading && <p className="text-sm text-gray-500">Carregando itens...</p>}

      {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded px-4 py-3 text-sm">{error}</div>}

      {!loading && !error && itens.length === 0 && <p className="text-sm text-gray-500">Nenhum item encontrado.</p>}

      {itensPagina.length > 0 && (
        <div className="overflow-x-auto border border-gray-200 rounded">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="px-3 py-2 font-medium text-gray-600">Item</th>
                <th className="px-3 py-2 font-medium text-gray-600">Descrição</th>
                <th className="px-3 py-2 font-medium text-gray-600">Qtd</th>
                <th className="px-3 py-2 font-medium text-gray-600">Unid.</th>
                <th className="px-3 py-2 font-medium text-gray-600">Val. Unit. Est.</th>
                <th className="px-3 py-2 font-medium text-gray-600">Val. Total</th>
                <th className="px-3 py-2 font-medium text-gray-600">Val. Unit. Hom.</th>
                <th className="px-3 py-2 font-medium text-gray-600">Val. Total Hom.</th>
                <th className="px-3 py-2 font-medium text-gray-600">Status</th>
                <th className="px-3 py-2 font-medium text-gray-600">Fornecedor</th>
                <th className="px-3 py-2 font-medium text-gray-600">Observações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {itensPagina.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-3 py-2">{item.item}</td>
                  <td
                    className="px-3 py-2 max-w-xs truncate text-ellipsis overflow-hidden whitespace-nowrap"
                    title={item.descricao}
                  >
                    {item.descricao}
                  </td>
                  <td className="px-3 py-2">{item.quantidade}</td>
                  <td className="px-3 py-2">{item.unidadeMedida}</td>
                  <td className="px-3 py-2">{formatMoney(item.valorUnitarioEstimado)}</td>
                  <td className="px-3 py-2">{formatMoney(item.valorTotal)}</td>
                  <td className="px-3 py-2">
                    {item.valorUnitarioHomologado ? formatMoney(item.valorUnitarioHomologado) : '-'}
                  </td>
                  <td className="px-3 py-2">
                    {item.valorTotalHomologado ? formatMoney(item.valorTotalHomologado) : '-'}
                  </td>
                  <td className="px-3 py-2">
                    <span className="inline-block bg-gray-100 rounded px-2 py-0.5 text-xs">
                      {item.statusCompra.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-3 py-2 max-w-xs truncate" title={item.razaoSocialFornecedorHomologado ?? ''}>
                    {item.razaoSocialFornecedorHomologado ?? '-'}
                  </td>
                  <td className="px-3 py-2">
                    {editingId === item.id ? (
                      <div className="flex flex-col gap-1">
                        <textarea
                          className="w-40 border border-gray-300 rounded px-2 py-1 text-xs resize-none"
                          rows={2}
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          placeholder="Adicionar observação..."
                        />
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => handleSave(item.id)}
                            className="text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded hover:bg-blue-700"
                          >
                            Salvar
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="text-[10px] bg-gray-300 text-gray-700 px-2 py-0.5 rounded hover:bg-gray-400"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <span className="text-xs max-w-[120px] truncate" title={item.observacoes ?? ''}>
                          {item.observacoes || '-'}
                        </span>
                        <button
                          type="button"
                          onClick={() => startEditing(item)}
                          className="text-[10px] text-blue-600 hover:underline shrink-0"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="text-[10px] text-red-600 hover:underline shrink-0"
                        >
                          Deletar
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {itens.length > ITENS_POR_PAGINA && (
        <div className="flex items-center justify-between mt-3 text-sm text-gray-600">
          <span>
            {itens.length} itens — Página {pagina} de {totalPaginas}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={pagina <= 1}
              onClick={() => setPagina((p) => p - 1)}
              className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={pagina >= totalPaginas}
              onClick={() => setPagina((p) => p + 1)}
              className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50"
            >
              Próxima
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
