export class Contrato {
  constructor(
    public readonly id: number,
    public readonly unidadeId: number,
    public readonly codigoUnidade: string,
    public readonly nomeUnidade: string,
    public readonly orgaoRazaoSocial: string,
    public readonly orgaoCnpj: string,
    public readonly anoCompra: number,
    public readonly sequencialCompra: number,
    public readonly numeroCompra: string | null,
    public readonly modalidadeNome: string,
    public readonly modoDisputaNome: string,
    public readonly registroDePreco: string,
    public readonly dataPublicacaoPncp: string | null,
    public readonly dataAberturaProposta: string | null,
    public readonly dataEncerramentoProposta: string | null,
  ) {}
}
