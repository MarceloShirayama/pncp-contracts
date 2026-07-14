export class Orgao {
  constructor(
    public readonly id: number,
    public readonly cnpj: string,
    public readonly razaoSocial: string,
    public readonly poderId: string | null,
    public readonly esferaId: string | null,
  ) {}
}
