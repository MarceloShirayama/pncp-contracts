import type { Contrato } from '../entities/contrato';

export interface ContratoFilters {
  ano?: number;
  modalidadeNome?: string;
  orgaoCnpj?: string;
  numeroCompra?: string;
  codigoUnidade?: string;
  dataEncerramentoInicio?: string;
  dataEncerramentoFim?: string;
  dataPublicacaoInicio?: string;
  dataPublicacaoFim?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  pagina?: number;
  limite?: number;
}

export interface ContratoEncerrado {
  contratoId: number;
  unidadeId: number;
  anoCompra: number;
  sequencialCompra: number;
  orgaoCnpj: string;
  dataEncerramentoProposta: string | null;
}

export interface ContratoRepository {
  findByUnidadeAndSequencial(
    unidadeId: number,
    anoCompra: number,
    sequencialCompra: number,
    modalidadeNome: string,
  ): Promise<Contrato | null>;
  save(contrato: Contrato): Promise<Contrato>;
  findWithFilters(filters: ContratoFilters): Promise<{ data: Contrato[]; total: number }>;
  findById(id: number): Promise<Contrato | null>;
  findAll(): Promise<Contrato[]>;
  findEncerrados(): Promise<ContratoEncerrado[]>;
}
