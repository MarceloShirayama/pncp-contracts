import type { Item } from '../entities/item';

export interface ItemFilters {
  descricao?: string;
  statusCompra?: string;
  dataPublicacaoInicio?: string;
  dataPublicacaoFim?: string;
  dataEncerramentoInicio?: string;
  dataEncerramentoFim?: string;
  fornecedorVinculado?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  pagina?: number;
  limite?: number;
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

export interface ItemRepository {
  findById(id: number): Promise<Item | null>;
  findByContrato(contratoId: number): Promise<Item[]>;
  findWithFilters(filters: ItemFilters): Promise<{ data: ItemRow[]; total: number }>;
  save(item: Item): Promise<Item>;
  update(item: Item): Promise<Item>;
}
