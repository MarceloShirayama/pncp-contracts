import { ArrowLeft } from '@phosphor-icons/react';
import type { ItemRow } from '../types';
import { STATUS_COMPRA_OPTIONS } from '../types';

interface Props {
  item: ItemRow;
  onBack: () => void;
}

function formatMoney(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatDate(date: string | null): string {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('pt-BR');
}

function getStatusLabel(value: string): string {
  return STATUS_COMPRA_OPTIONS.find((o) => o.value === value)?.label ?? value;
}

export default function ItemDetail({ item, onBack }: Props) {
  const c = item.contrato;
  const f = item.fornecedor;
  const temResultado = !!item.fornecedorId;

  function SituacaoBadge() {
    if (!temResultado) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-warning-bg text-warning border border-warning/20">
          Pendente
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-success-bg text-success border border-success/20">
        Verificado
      </span>
    );
  }

  function LabelValue({ label, value, className }: { label: string; value: React.ReactNode; className?: string }) {
    return (
      <div className={className}>
        <span className="block text-[11px] text-text-muted mb-0.5">{label}</span>
        <span className="block text-[13px] text-text-primary font-medium">{value}</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 mb-4 shrink-0">
        <button
          type="button"
          onClick={onBack}
          className="p-1.5 rounded-md text-text-muted hover:text-text-primary hover:bg-surface-muted transition-colors"
          aria-label="Voltar para lista"
        >
          <ArrowLeft size={18} />
        </button>
        <h2 className="text-base font-semibold text-text-primary">
          Item #{item.item}
        </h2>
      </div>

      <div className="flex-1 overflow-auto space-y-4">
        <div className="bg-surface border border-border rounded-lg p-4">
          <p className="text-sm text-text-primary leading-relaxed">{item.descricao}</p>
        </div>

        <div className="bg-surface border border-border rounded-lg p-4">
          <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">Resultado</h3>
          <div className="grid grid-cols-2 gap-4">
            <LabelValue label="Situacao" value={<SituacaoBadge />} />
            <LabelValue
              label="Fornecedor"
              value={
                f ? (
                  <span className="truncate block" title={`${f.razaoSocial} (${f.ni})`}>
                    {f.razaoSocial} ({f.ni})
                  </span>
                ) : (
                  <span className="text-text-muted">-</span>
                )
              }
            />
          </div>
        </div>

        <div className="bg-surface border border-border rounded-lg p-4">
          <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">Valores</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <LabelValue label="Unit. Estimado" value={formatMoney(item.valorUnitarioEstimado)} />
            <LabelValue label="Total Estimado" value={formatMoney(item.valorTotal)} />
            <LabelValue
              label="Contratado"
              value={item.valorContratado != null ? formatMoney(item.valorContratado) : '-'}
            />
            <LabelValue
              label="Unit. Homologado"
              value={item.valorUnitarioHomologado ? formatMoney(item.valorUnitarioHomologado) : '-'}
            />
            <LabelValue
              label="Total Homologado"
              value={item.valorTotalHomologado ? formatMoney(item.valorTotalHomologado) : '-'}
            />
          </div>
        </div>

        <div className="bg-surface border border-border rounded-lg p-4">
          <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">Licitacao</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <LabelValue label="Modalidade" value={c.modalidadeNome} />
            <LabelValue label="Orgao" value={c.unidade.orgao.razaoSocial} className="sm:col-span-2" />
            <LabelValue label="Unidade" value={`${c.unidade.codigoUnidade} - ${c.unidade.nomeUnidade}`} className="sm:col-span-2" />
            <LabelValue label="N Compra" value={c.numeroCompra ?? '-'} />
            <LabelValue label="Qtd" value={item.quantidade} />
            <LabelValue label="Unid. Medida" value={item.unidadeMedida} />
          </div>
        </div>

        <div className="bg-surface border border-border rounded-lg p-4">
          <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">Datas</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <LabelValue label="Publicacao" value={formatDate(c.dataPublicacaoPncp)} />
            <LabelValue label="Encerramento" value={formatDate(c.dataEncerramentoProposta)} />
            <LabelValue label="Empenho" value={formatDate(item.dataEmpenho)} />
            <LabelValue label="Entrega" value={formatDate(item.dataEntrega)} />
            <LabelValue label="Pagamento" value={formatDate(item.dataPagamento)} />
            <LabelValue label="Prev. Pagamento" value={formatDate(item.dataPrevisaoPagamento)} />
          </div>
        </div>

        <div className="bg-surface border border-border rounded-lg p-4">
          <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">Documentos</h3>
          <div className="grid grid-cols-2 gap-4">
            <LabelValue label="N Empenho" value={item.numeroEmpenho ?? '-'} />
            <LabelValue label="N NF" value={item.numeroNfVenda ?? '-'} />
          </div>
        </div>

        <div className="bg-surface border border-border rounded-lg p-4">
          <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">Observacoes</h3>
          <p className="text-sm text-text-primary">{item.observacoes || '-'}</p>
        </div>
      </div>
    </div>
  );
}
