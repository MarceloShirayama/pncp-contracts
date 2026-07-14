import { useEffect, useState } from 'react';
import { getContrato } from '../api';
import type { Contrato, Item } from '../types';

interface Props {
  contrato: Contrato;
  onBack: () => void;
}

function formatMoney(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export default function ContractDetail({ contrato, onBack }: Props) {
  const [itens, setItens] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    getContrato(contrato.id)
      .then((res) => setItens(res.itens))
      .catch((err) => setError(err instanceof Error ? err.message : 'Erro ao carregar detalhes'))
      .finally(() => setLoading(false));
  }, [contrato.id]);

  return (
    <div>
      <button type="button" onClick={onBack} className="text-sm text-blue-600 hover:underline mb-4 inline-block">
        &larr; Voltar para lista
      </button>

      <h2 className="text-lg font-semibold mb-4">Detalhe do Contrato</h2>

      <div className="bg-white border border-gray-200 rounded p-4 mb-6 text-sm space-y-2">
        <p>
          <span className="font-medium text-gray-600">Nº Compra:</span> {contrato.numeroCompra ?? '-'}
        </p>
        <p>
          <span className="font-medium text-gray-600">Ano:</span> {contrato.anoCompra}
        </p>
        <p>
          <span className="font-medium text-gray-600">Modalidade:</span> {contrato.modalidadeNome}
        </p>
        <p>
          <span className="font-medium text-gray-600">Modo Disputa:</span> {contrato.modoDisputaNome}
        </p>
        <p>
          <span className="font-medium text-gray-600">Registro de Preço:</span>{' '}
          {contrato.registroDePreco === 'Sim' ? 'Sim' : 'Não'}
        </p>
        <p>
          <span className="font-medium text-gray-600">Publicação PNCP:</span> {contrato.dataPublicacaoPncp ?? '-'}
        </p>
        <p>
          <span className="font-medium text-gray-600">Abertura Proposta:</span> {contrato.dataAberturaProposta ?? '-'}
        </p>
        <p>
          <span className="font-medium text-gray-600">Encerramento Proposta:</span> {contrato.dataEncerramentoProposta}
        </p>
      </div>

      <h3 className="text-md font-semibold mb-3">Itens</h3>

      {loading && <p className="text-sm text-gray-500">Carregando itens...</p>}

      {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded px-4 py-3 text-sm">{error}</div>}

      {!loading && !error && itens.length === 0 && <p className="text-sm text-gray-500">Nenhum item encontrado.</p>}

      {itens.length > 0 && (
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
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {itens.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-3 py-2">{item.item}</td>
                  <td className="px-3 py-2 max-w-xs truncate" title={item.descricao}>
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
