export interface FetchContratacoesParams {
  dataInicial: string;
  dataFinal: string;
  codigoModalidadeContratacao: number;
  uf?: string;
  srp?: 'Sim' | 'Nao';
  paginaInicial?: number;
  tamanhoPagina?: number;
}

export interface FetchContratacoesResult {
  totalContratos: number;
  paginasProcessadas: number;
  totalIgnorados: number;
  erros: string[];
}

export interface ListContratosParams {
  numeroCompra?: string;
  codigoUnidade?: string;
  dataEncerramentoInicio?: string;
  dataEncerramentoFim?: string;
  dataPublicacaoInicio?: string;
  dataPublicacaoFim?: string;
  sortBy?: string;
  sortOrder?: string;
  pagina?: string;
  limite?: string;
}

export interface UnidadeResult {
  id: number;
  codigoUnidade: string;
  nomeUnidade: string;
  orgaoRazaoSocial: string;
}

export interface ExportParams {
  ano?: string;
  modalidade?: string;
  dataEncerramentoInicio?: string;
  dataEncerramentoFim?: string;
  dataPublicacaoInicio?: string;
  dataPublicacaoFim?: string;
}

export interface Contrato {
  id: number;
  unidadeId: number;
  codigoUnidade: string;
  nomeUnidade: string;
  orgaoRazaoSocial: string;
  orgaoCnpj: string;
  anoCompra: number;
  sequencialCompra: number;
  numeroCompra: string | null;
  modalidadeNome: string;
  modoDisputaNome: string;
  registroDePreco: string;
  dataPublicacaoPncp: string | null;
  dataAberturaProposta: string | null;
  dataEncerramentoProposta: string | null;
}

export interface ListContratosResult {
  data: Contrato[];
  total: number;
  pagina: number;
  limite: number;
}

export interface ListItensParams {
  descricao?: string;
  statusCompra?: string;
  dataPublicacaoInicio?: string;
  dataPublicacaoFim?: string;
  dataEncerramentoInicio?: string;
  dataEncerramentoFim?: string;
  fornecedorVinculado?: string;
  sortBy?: string;
  sortOrder?: string;
  pagina?: string;
  limite?: string;
}

export interface ItemRow {
  id: number;
  contratoId: number;
  item: number;
  descricao: string;
  quantidade: number;
  unidadeMedida: string;
  valorUnitarioEstimado: number;
  valorTotal: number;
  valorContratado: number | null;
  observacoes: string | null;
  dataEmpenho: string | null;
  numeroEmpenho: string | null;
  dataEntrega: string | null;
  dataPagamento: string | null;
  dataPrevisaoPagamento: string | null;
  numeroNfVenda: string | null;
  valorUnitarioHomologado: number;
  valorTotalHomologado: number;
  statusCompra: string;
  fornecedorId: number | null;
  fornecedor: { razaoSocial: string; ni: string } | null;
  contrato: {
    numeroCompra: string | null;
    modalidadeNome: string;
    dataPublicacaoPncp: string | null;
    dataEncerramentoProposta: string | null;
    unidade: {
      codigoUnidade: string;
      nomeUnidade: string;
      orgao: { razaoSocial: string };
    };
  };
}

export interface ListItensResult {
  data: ItemRow[];
  total: number;
  pagina: number;
  limite: number;
}

export interface Fornecedor {
  id: number;
  ni: string;
  razaoSocial: string;
  createdAt: string;
  updatedAt: string;
}

export interface Item {
  id: number;
  contratoId: number;
  item: number;
  descricao: string;
  quantidade: number;
  unidadeMedida: string;
  valorUnitarioEstimado: number;
  valorTotal: number;
  valorContratado: number | null;
  observacoes: string | null;
  dataEmpenho: string | null;
  numeroEmpenho: string | null;
  dataEntrega: string | null;
  dataPagamento: string | null;
  dataPrevisaoPagamento: string | null;
  numeroNfVenda: string | null;
  valorUnitarioHomologado: number;
  valorTotalHomologado: number;
  statusCompra: string;
  fornecedorId: number | null;
  fornecedor?: Fornecedor | null;
}

export interface ContratoDetail {
  contrato: Contrato;
  itens: Item[];
}

export interface CheckResultadosResult {
  totalContratosVerificados: number;
  totalItensVerificados: number;
  totalItensAtualizados: number;
  totalItensMeuCnpj: number;
  erros: string[];
}

export const STATUS_COMPRA_OPTIONS = [
  { value: 'HABILITADO', label: 'Habilitado' },
  { value: 'HOMOLOGADO', label: 'Homologado' },
  { value: 'EM_ANALISE', label: 'Em Análise' },
  { value: 'PROPOSTA', label: 'Proposta' },
  { value: 'PROPOSTA_ACEITA', label: 'Proposta Aceita' },
  { value: 'DISPUTA', label: 'Disputa' },
  { value: 'EM_ENTREGA', label: 'Em Entrega' },
  { value: 'EM_PAGTO', label: 'Em Pagamento' },
  { value: 'PAGO', label: 'Pago' },
  { value: 'NAO_GANHAMOS', label: 'Não Ganhamos' },
  { value: 'NAO_PARTICIPAMOS', label: 'Não Participamos' },
  { value: 'EM_RECURSO', label: 'Em Recurso' },
] as const;
