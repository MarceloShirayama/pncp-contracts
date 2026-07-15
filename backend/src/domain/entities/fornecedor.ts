export class Fornecedor {
  constructor(
    public readonly id: number,
    public readonly ni: string,
    public readonly razaoSocial: string,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}
}
