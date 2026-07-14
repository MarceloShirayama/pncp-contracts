export class UnidadeOrgao {
  constructor(
    public readonly id: number,
    public readonly orgaoId: number,
    public readonly codigoUnidade: string,
    public readonly nomeUnidade: string,
    public readonly municipioNome: string | null,
    public readonly ufSigla: string | null,
    public readonly ufNome: string | null,
    public readonly codigoIbge: string | null,
  ) {}
}
