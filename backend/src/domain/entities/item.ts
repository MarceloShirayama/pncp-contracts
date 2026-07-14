export type StatusCompra =
  | 'HABILITADO'
  | 'HOMOLOGADO'
  | 'EM_ANALISE'
  | 'PROPOSTA'
  | 'PROPOSTA_ACEITA'
  | 'DISPUTA'
  | 'EM_ENTREGA'
  | 'EM_PAGTO'
  | 'PAGO'
  | 'NAO_GANHAMOS'
  | 'NAO_PARTICIPAMOS'
  | 'EM_RECURSO';

export class Item {
  constructor(
    public readonly id: number,
    public readonly contratoId: number,
    public readonly item: number,
    public readonly descricao: string,
    public readonly quantidade: number,
    public readonly unidadeMedida: string,
    public readonly valorUnitarioEstimado: number,
    public readonly valorTotal: number,
    public readonly valorContratado: number | null,
    public readonly observacoes: string | null,
    public readonly dataEmpenho: string | null,
    public readonly numeroEmpenho: string | null,
    public readonly dataEntrega: string | null,
    public readonly dataPagamento: string | null,
    public readonly dataPrevisaoPagamento: string | null,
    public readonly numeroNfVenda: string | null,
    public readonly razaoSocialFornecedorHomologado: string | null,
    public readonly niFornecedorHomologado: string | null,
    public readonly valorUnitarioHomologado: number,
    public readonly valorTotalHomologado: number,
    public readonly statusCompra: StatusCompra,
  ) {}
}
