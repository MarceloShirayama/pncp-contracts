import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Contrato } from '../types';
import ContractDetail from './ContractDetail';

vi.mock('../api', () => ({
  getContrato: vi.fn().mockResolvedValue({ itens: [] }),
}));

const contratoBase: Contrato = {
  id: 1,
  unidadeId: 1,
  codigoUnidade: '123',
  nomeUnidade: 'Unidade Teste',
  orgaoRazaoSocial: 'Órgão Teste',
  orgaoCnpj: '12345678000199',
  anoCompra: 2024,
  sequencialCompra: 1,
  numeroCompra: '001',
  modalidadeNome: 'Pregão',
  modoDisputaNome: 'Eletrônico',
  registroDePreco: 'Sim',
  dataPublicacaoPncp: '2024-01-01',
  dataAberturaProposta: '2024-02-01',
  dataEncerramentoProposta: '2024-03-01',
};

describe('ContractDetail', () => {
  afterEach(cleanup);

  it('renderiza badge "Registro de Preços" ao lado de Encerramento Proposta quando registroDePreco é "Sim"', () => {
    render(<ContractDetail contrato={contratoBase} onBack={vi.fn()} />);
    expect(screen.getByText(/Encerramento Proposta:/)).toBeInTheDocument();
    expect(screen.getByText(/Registro de Preços/)).toBeInTheDocument();
  });

  it('não renderiza badge "Registro de Preços" quando registroDePreco não é "Sim"', () => {
    const contrato = { ...contratoBase, registroDePreco: 'Nao' };
    render(<ContractDetail contrato={contrato} onBack={vi.fn()} />);
    expect(screen.getByText(/Encerramento Proposta:/)).toBeInTheDocument();
    expect(screen.queryByText(/Registro de Preços/)).not.toBeInTheDocument();
  });

  it('renderiza link "Ver no PNCP" com href correto', () => {
    render(<ContractDetail contrato={contratoBase} onBack={vi.fn()} />);
    const link = screen.getByRole('link', { name: /Ver no PNCP/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute(
      'href',
      'https://pncp.gov.br/app/editais/12345678000199/2024/1'
    );
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
