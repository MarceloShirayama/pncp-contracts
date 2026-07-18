import { ArrowLeft, ArrowUpRight, Check, NotePencil, Trash } from '@phosphor-icons/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { getContrato, updateItemObservacao, updateItemStatus } from '../api';
import type { Contrato, Item } from '../types';
import { STATUS_COMPRA_OPTIONS } from '../types';

interface Props {
  contrato: Contrato;
  onBack: () => void;
}

const ITENS_POR_PAGINA = 10;
const DENSITY_KEY = 'contract-detail-density';

type Density = 'normal' | 'compact';
type StatusLevel = 'success' | 'warning' | 'danger' | 'info' | 'muted';

const STATUS_LEVEL: Record<string, StatusLevel> = {
  HOMOLOGADO: 'success',
  PAGO: 'success',
  EM_ANALISE: 'warning',
  EM_RECURSO: 'warning',
  PROPOSTA: 'warning',
  DISPUTA: 'warning',
  NAO_GANHAMOS: 'danger',
  NAO_PARTICIPAMOS: 'danger',
  HABILITADO: 'info',
  PROPOSTA_ACEITA: 'info',
  EM_ENTREGA: 'info',
  EM_PAGTO: 'info',
};

const STATUS_COLORS: Record<StatusLevel, string> = {
  success: 'bg-success text-white border-transparent',
  warning: 'bg-warning text-white border-transparent',
  danger: 'bg-danger text-white border-transparent',
  info: 'bg-info text-white border-transparent',
  muted: 'bg-surface-muted text-text-muted border-border',
};

function formatMoney(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatDate(date: string | null): string {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('pt-BR');
}

function buildPncpUrl(c: Contrato): string {
  return `https://pncp.gov.br/app/editais/${c.orgaoCnpj}/${c.anoCompra}/${c.sequencialCompra}`;
}

function getStatusLevel(status: string): StatusLevel {
  return STATUS_LEVEL[status] ?? 'muted';
}

function getStatusLabel(value: string): string {
  return STATUS_COMPRA_OPTIONS.find((o) => o.value === value)?.label ?? value;
}

function getInitials(name: string): string {
  return name.charAt(0).toUpperCase();
}

export default function ContractDetail({ contrato, onBack }: Props) {
  const [itens, setItens] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagina, setPagina] = useState(1);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');
  const [density, setDensity] = useState<Density>(() => {
    if (typeof window === 'undefined') return 'normal';
    return (localStorage.getItem(DENSITY_KEY) as Density) ?? 'normal';
  });

  const [dropdownState, setDropdownState] = useState<{ id: number; rect: DOMRect } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const toggleDensity = () => {
    const next: Density = density === 'normal' ? 'compact' : 'normal';
    setDensity(next);
    localStorage.setItem(DENSITY_KEY, next);
  };

  const handleSave = useCallback(
    async (itemId: number) => {
      setItens((prev) => prev.map((i) => (i.id === itemId ? { ...i, observacoes: editValue } : i)));
      setEditingId(null);
      try {
        await updateItemObservacao(itemId, editValue);
      } catch (err) {
        console.error('Erro ao salvar observação:', err);
      }
    },
    [editValue],
  );

  const handleDelete = useCallback(async (itemId: number) => {
    setItens((prev) => prev.map((i) => (i.id === itemId ? { ...i, observacoes: '' } : i)));
    try {
      await updateItemObservacao(itemId, '');
    } catch (err) {
      console.error('Erro ao deletar observação:', err);
    }
  }, []);

  const startEditing = useCallback((item: Item) => {
    setEditingId(item.id);
    setEditValue(item.observacoes ?? '');
  }, []);

  const handleStatusChange = useCallback(async (itemId: number, newStatus: string) => {
    setDropdownState(null);
    setItens((prev) => prev.map((i) => (i.id === itemId ? { ...i, statusCompra: newStatus } : i)));
    try {
      await updateItemStatus(itemId, newStatus);
    } catch (err) {
      console.error('Erro ao atualizar status:', err);
      setItens((prev) => prev.map((i) => (i.id === itemId ? { ...i, statusCompra: i.statusCompra } : i)));
    }
  }, []);

  // Fecha dropdown ao scrollar tabela ou janela
  useEffect(() => {
    if (!dropdownState) return;
    const close = () => setDropdownState(null);
    window.addEventListener('scroll', close, { capture: true, passive: true });
    scrollRef.current?.addEventListener('scroll', close, { passive: true });
    return () => {
      window.removeEventListener('scroll', close, { capture: true });
      scrollRef.current?.removeEventListener('scroll', close);
    };
  }, [dropdownState]);

  // Fecha dropdown ao clicar fora
  useEffect(() => {
    if (!dropdownState) return;
    const handleClick = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      if (!el.closest('[data-dd]') && !el.closest('[data-dd-btn]')) {
        setDropdownState(null);
      }
    };
    const id = setTimeout(() => document.addEventListener('click', handleClick), 0);
    return () => {
      clearTimeout(id);
      document.removeEventListener('click', handleClick);
    };
  }, [dropdownState]);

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

  const py = density === 'compact' ? 'py-1' : 'py-1.5';
  const textSize = density === 'compact' ? 'text-xs' : 'text-[13px]';

  const startRecord = itens.length === 0 ? 0 : (pagina - 1) * ITENS_POR_PAGINA + 1;
  const endRecord = Math.min(pagina * ITENS_POR_PAGINA, itens.length);

  return (
    <div className="flex flex-col h-full">
      {/* Back + title + actions */}
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="p-1.5 rounded-md text-text-muted hover:text-text-primary hover:bg-surface-muted transition-colors"
            aria-label="Voltar para lista"
          >
            <ArrowLeft size={18} />
          </button>
          <h2 className="text-base font-semibold text-text-primary">Detalhe do Contrato</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleDensity}
            className="px-2 py-1 rounded-md text-xs text-text-muted border border-border hover:text-text-primary hover:bg-surface-muted transition-colors"
            title={density === 'compact' ? 'Modo normal' : 'Modo compacto'}
          >
            {density === 'compact' ? 'Normal' : 'Compacto'}
          </button>
          <a
            href={buildPncpUrl(contrato)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-accent-secondary hover:bg-accent-secondary/10 transition-colors"
            title="Abrir contrato no PNCP"
          >
            Ver no PNCP
            <ArrowUpRight size={14} />
          </a>
        </div>
      </div>

      {/* Compact metadata grid (2 rows x 5 cols) */}
      <div className="bg-surface border border-border rounded-lg p-3 mb-4 text-xs shrink-0">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-4 gap-y-2">
          <div>
            <span className="text-text-muted">Órgão</span>
            <p className="text-text-primary font-medium truncate" title={contrato.orgaoRazaoSocial}>
              {contrato.orgaoRazaoSocial}
            </p>
          </div>
          <div>
            <span className="text-text-muted">Nº Compra</span>
            <p className="text-text-primary font-medium">{contrato.numeroCompra ?? '-'}</p>
          </div>
          <div>
            <span className="text-text-muted">Ano / Modalidade</span>
            <p className="text-text-primary font-medium">
              {contrato.anoCompra} &middot; {contrato.modalidadeNome}
            </p>
          </div>
          <div>
            <span className="text-text-muted">Unidade</span>
            <p
              className="text-text-primary font-medium text-xs truncate"
              title={`${contrato.codigoUnidade} - ${contrato.nomeUnidade}`}
            >
              {contrato.codigoUnidade} - {contrato.nomeUnidade}
            </p>
          </div>
          <div>
            <span className="text-text-muted">Modo Disputa</span>
            <p className="text-text-primary font-medium">{contrato.modoDisputaNome}</p>
          </div>
          <div>
            <span className="text-text-muted">Publicação PNCP</span>
            <p className="text-text-primary font-medium">{formatDate(contrato.dataPublicacaoPncp)}</p>
          </div>
          <div>
            <span className="text-text-muted">Abertura Proposta</span>
            <p className="text-text-primary font-medium">{formatDate(contrato.dataAberturaProposta)}</p>
          </div>
          <div>
            <span className="text-text-muted">Encerramento Proposta</span>
            <p className="text-text-primary font-medium flex items-center gap-1.5">
              {formatDate(contrato.dataEncerramentoProposta)}
              {contrato.registroDePreco === 'Sim' && (
                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-success-bg text-success">
                  SRP
                </span>
              )}
            </p>
          </div>
          <div>
            <span className="text-text-muted">Fornecedor</span>
            <p className="text-text-primary font-medium">-</p>
          </div>
          <div>
            <span className="text-text-muted">Total Itens</span>
            <p className="text-text-primary font-medium">
              {itens.length} {loading ? '' : `item${itens.length !== 1 ? 's' : ''}`}
            </p>
          </div>
        </div>
      </div>

      {/* Section title */}
      <div className="flex items-center justify-between mb-4 shrink-0">
        <h3 className="text-sm font-semibold text-text-primary">Itens ({itens.length})</h3>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <div className="divide-y divide-border-light animate-pulse">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex gap-4 px-4 py-3">
                <div className="h-3 bg-border rounded w-6" />
                <div className="h-3 bg-border rounded w-24 flex-1" />
                <div className="h-3 bg-border rounded w-10" />
                <div className="h-3 bg-border rounded w-8" />
                <div className="h-3 bg-border rounded w-16" />
                <div className="h-3 bg-border rounded w-16" />
                <div className="h-3 bg-border rounded w-16" />
                <div className="h-3 bg-border rounded w-16" />
                <div className="h-3 bg-border rounded w-20" />
                <div className="h-3 bg-border rounded w-16" />
                <div className="h-3 bg-border rounded w-12" />
              </div>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="bg-danger-bg border border-danger/20 text-danger rounded-lg px-4 py-2.5 text-xs mb-4">
          {error}
        </div>
      )}

      {!loading && !error && itens.length === 0 && (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-sm text-text-muted">Nenhum item encontrado.</p>
        </div>
      )}

      {/* Table */}
      {!loading && itensPagina.length > 0 && (
        <>
          <div className="bg-surface border border-border rounded-lg overflow-hidden flex flex-col">
            <div className="overflow-auto" ref={scrollRef}>
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="bg-surface-muted border-b border-border text-text-muted text-xs uppercase tracking-wider">
                    <th className="sticky left-0 z-20 bg-surface-muted px-3 py-2 text-left font-medium w-[5%] min-w-[50px] after:absolute after:right-0 after:top-0 after:h-full after:w-px after:bg-border">
                      Item
                    </th>
                    <th className="px-3 py-2 text-left font-medium w-[20%] min-w-[140px]">Descrição</th>
                    <th className="px-3 py-2 text-left font-medium w-[5%] min-w-[40px]">Qtd</th>
                    <th className="px-3 py-2 text-left font-medium w-[5%] min-w-[40px]">Unid.</th>
                    <th className="px-3 py-2 text-left font-medium w-[10%] min-w-[80px]">V.U.Est.</th>
                    <th className="px-3 py-2 text-left font-medium w-[10%] min-w-[80px]">V.Total</th>
                    <th className="px-3 py-2 text-left font-medium w-[10%] min-w-[80px]">V.U.Hom.</th>
                    <th className="px-3 py-2 text-left font-medium w-[10%] min-w-[80px]">V.T.Hom.</th>
                    <th className="sticky right-0 z-20 bg-surface-muted px-3 py-2 text-left font-medium w-[12%] min-w-[110px] before:absolute before:left-0 before:top-0 before:h-full before:w-px before:bg-border">
                      Status
                    </th>
                    <th className="px-3 py-2 text-left font-medium w-[8%] min-w-[80px]">Fornec.</th>
                    <th className="px-3 py-2 text-left font-medium w-[10%] min-w-[80px]">Obs.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light">
                  {itensPagina.map((item, idx) => {
                    const level = getStatusLevel(item.statusCompra);
                    const fornecedor = item.fornecedor;
                    return (
                      <tr
                        key={item.id}
                        className={`${idx % 2 === 0 ? 'bg-surface' : 'bg-surface-muted/40'} hover:bg-info-bg/50 transition-colors`}
                      >
                        {/* Item - sticky left */}
                        <td
                          className={`sticky left-0 z-10 ${idx % 2 === 0 ? 'bg-surface' : 'bg-surface-muted/40'} px-3 ${py} text-text-primary font-medium whitespace-nowrap after:absolute after:right-0 after:top-0 after:h-full after:w-px after:bg-border`}
                        >
                          {item.item}
                        </td>
                        <td className={`px-3 ${py} text-text-secondary truncate max-w-[200px]`} title={item.descricao}>
                          {item.descricao}
                        </td>
                        <td className={`px-3 ${py} text-text-primary whitespace-nowrap`}>{item.quantidade}</td>
                        <td className={`px-3 ${py} text-text-secondary whitespace-nowrap`}>{item.unidadeMedida}</td>
                        <td className={`px-3 ${py} text-text-primary whitespace-nowrap ${textSize}`}>
                          {formatMoney(item.valorUnitarioEstimado)}
                        </td>
                        <td className={`px-3 ${py} text-text-primary whitespace-nowrap ${textSize}`}>
                          {formatMoney(item.valorTotal)}
                        </td>
                        <td className={`px-3 ${py} text-text-primary whitespace-nowrap ${textSize}`}>
                          {item.valorUnitarioHomologado ? formatMoney(item.valorUnitarioHomologado) : '-'}
                        </td>
                        <td className={`px-3 ${py} text-text-primary whitespace-nowrap ${textSize}`}>
                          {item.valorTotalHomologado ? formatMoney(item.valorTotalHomologado) : '-'}
                        </td>
                        {/* Status - sticky right */}
                        <td
                          className={`sticky right-0 z-10 ${idx % 2 === 0 ? 'bg-surface' : 'bg-surface-muted/40'} px-3 ${py} before:absolute before:left-0 before:top-0 before:h-full before:w-px before:bg-border relative`}
                        >
                          <div className="relative">
                            <button
                              type="button"
                              data-dd-btn
                              onClick={(e) => {
                                const rect = e.currentTarget.getBoundingClientRect();
                                setDropdownState(prev => prev?.id === item.id ? null : { id: item.id, rect });
                              }}
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${STATUS_COLORS[level]} transition-colors hover:opacity-80`}
                            >
                              {getStatusLabel(item.statusCompra)}
                            </button>
                          </div>
                        </td>
                        <td className={`px-3 ${py} text-text-secondary`}>
                          {fornecedor ? (
                            <div
                              className="flex items-center gap-1.5"
                              title={`${fornecedor.razaoSocial} (${fornecedor.ni})`}
                            >
                              <div className="w-5 h-5 rounded-full bg-accent/20 flex items-center justify-center text-[10px] font-semibold text-accent shrink-0">
                                {getInitials(fornecedor.razaoSocial)}
                              </div>
                              <span className="truncate max-w-[80px]">{fornecedor.razaoSocial}</span>
                            </div>
                          ) : (
                            '-'
                          )}
                        </td>
                        <td className={`px-3 ${py}`}>
                          {editingId === item.id ? (
                            <div className="flex flex-col gap-1">
                              <textarea
                                className="border border-border rounded-md px-2 py-1 text-xs resize-none bg-surface text-text-primary focus:ring-1 focus:ring-accent focus:border-accent outline-none"
                                rows={2}
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                placeholder="Adicionar observação..."
                              />
                              <div className="flex gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleSave(item.id)}
                                  className="text-[10px] bg-accent text-white px-2 py-0.5 rounded hover:bg-accent-hover transition-colors"
                                >
                                  Salvar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingId(null)}
                                  className="text-[10px] border border-border text-text-muted px-2 py-0.5 rounded hover:bg-surface-muted transition-colors"
                                >
                                  Cancelar
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1">
                              <span
                                className={`${textSize} text-text-muted truncate max-w-[60px]`}
                                title={item.observacoes ?? ''}
                              >
                                {item.observacoes || '-'}
                              </span>
                              <div className="flex shrink-0">
                                <button
                                  type="button"
                                  onClick={() => startEditing(item)}
                                  className="p-0.5 text-text-muted hover:text-accent transition-colors"
                                  title="Editar observação"
                                >
                                  <NotePencil size={12} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(item.id)}
                                  className="p-0.5 text-text-muted hover:text-danger transition-colors"
                                  title="Deletar observação"
                                >
                                  <Trash size={12} />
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

            {/* Footer pagination */}
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-border bg-surface-muted/40 text-xs text-text-muted">
              <span className="hidden sm:inline">
                Mostrando {startRecord} a {endRecord} de {itens.length} itens
              </span>
              <span className="sm:hidden">
                {pagina}/{totalPaginas}
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  disabled={pagina <= 1}
                  onClick={() => setPagina((p) => p - 1)}
                  className="px-2 py-1 border border-border rounded-md hover:bg-surface hover:text-text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Anterior
                </button>
                <button
                  type="button"
                  disabled={pagina >= totalPaginas}
                  onClick={() => setPagina((p) => p + 1)}
                  className="px-2 py-1 border border-border rounded-md hover:bg-surface hover:text-text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Próximo
                </button>
              </div>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="lg:hidden mt-4 space-y-2">
            {itensPagina.map((item) => {
              const fornecedor = item.fornecedor;
              const level = getStatusLevel(item.statusCompra);
              return (
                <div key={item.id} className="bg-surface border border-border rounded-lg p-3">
                  <div className="flex items-start justify-between mb-1.5">
                    <span className="text-sm font-medium text-text-primary">Item {item.item}</span>
                    <div className="relative">
                      <button
                        type="button"
                        data-dd-btn
                        onClick={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setDropdownState(prev => prev?.id === item.id ? null : { id: item.id, rect });
                        }}
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium border ${STATUS_COLORS[level]} transition-colors hover:opacity-80`}
                      >
                        {getStatusLabel(item.statusCompra)}
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-text-secondary mb-2 line-clamp-2" title={item.descricao}>
                    {item.descricao}
                  </p>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-text-muted">
                    <span>
                      Qtd: <strong className="text-text-primary">{item.quantidade}</strong>
                    </span>
                    <span>
                      Unid.: <strong className="text-text-primary">{item.unidadeMedida}</strong>
                    </span>
                    <span>
                      V.U.Est.: <strong className="text-text-primary">{formatMoney(item.valorUnitarioEstimado)}</strong>
                    </span>
                    <span>
                      V.Total: <strong className="text-text-primary">{formatMoney(item.valorTotal)}</strong>
                    </span>
                    <span>
                      V.U.Hom.:{' '}
                      <strong className="text-text-primary">
                        {item.valorUnitarioHomologado ? formatMoney(item.valorUnitarioHomologado) : '-'}
                      </strong>
                    </span>
                    <span>
                      V.T.Hom.:{' '}
                      <strong className="text-text-primary">
                        {item.valorTotalHomologado ? formatMoney(item.valorTotalHomologado) : '-'}
                      </strong>
                    </span>
                    <span className="col-span-2 truncate">
                      Fornecedor: <strong className="text-text-primary">{fornecedor?.razaoSocial ?? '-'}</strong>
                    </span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-border">
                    {editingId === item.id ? (
                      <div className="flex flex-col gap-1">
                        <textarea
                          className="border border-border rounded-md px-2 py-1 text-xs resize-none bg-surface text-text-primary focus:ring-1 focus:ring-accent outline-none"
                          rows={2}
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          placeholder="Adicionar observação..."
                        />
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => handleSave(item.id)}
                            className="text-xs bg-accent text-white px-3 py-1 rounded hover:bg-accent-hover transition-colors"
                          >
                            Salvar
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="text-xs border border-border text-text-muted px-3 py-1 rounded hover:bg-surface-muted transition-colors"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-text-muted">
                          Obs: <strong className="text-text-primary">{item.observacoes || '-'}</strong>
                        </span>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => startEditing(item)}
                            className="p-1 text-text-muted hover:text-accent transition-colors"
                            title="Editar observação"
                          >
                            <NotePencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            className="p-1 text-text-muted hover:text-danger transition-colors"
                            title="Deletar observação"
                          >
                            <Trash size={14} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Dropdown portal */}
      {dropdownState && (() => {
        const item = itens.find(i => i.id === dropdownState.id);
        if (!item) return null;
        const r = dropdownState.rect;
        const w = 220;
        let left = Math.max(8, Math.min(r.right - w, window.innerWidth - w - 8));
        let top = r.bottom + 4;
        if (top + 300 > window.innerHeight) {
          top = Math.max(8, r.top - 300);
        }
        return createPortal(
          <div
            data-dd
            className="fixed z-[60] bg-surface border border-border rounded-lg shadow-lg py-1"
            style={{ top, left, minWidth: w }}
          >
            <div className="px-3 py-1.5 text-[10px] font-semibold text-text-secondary uppercase tracking-wider">
              Alterar status
            </div>
            <div>
              {STATUS_COMPRA_OPTIONS.map((opt) => {
                const optLevel = getStatusLevel(opt.value);
                const isSelected = item.statusCompra === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleStatusChange(item.id, opt.value)}
                    className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs transition-colors hover:bg-surface-muted ${
                      isSelected ? 'bg-accent/5' : ''
                    }`}
                  >
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${STATUS_COLORS[optLevel]}`}>
                      {opt.label}
                    </span>
                    {isSelected && (
                      <Check size={12} weight="bold" className="text-accent shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        );
      })()}
    </div>
  );
}
