import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import ContractsList from './ContractsList';

const mockData = [
  {
    id: 1, unidadeId: 1, codigoUnidade: '01001', nomeUnidade: 'Unidade A',
    orgaoRazaoSocial: 'Orgão Alpha', orgaoCnpj: '11111111000111',
    anoCompra: 2024, sequencialCompra: 1, numeroCompra: '001',
    modalidadeNome: 'Pregão', modoDisputaNome: 'Eletrônico',
    registroDePreco: 'Sim',
    dataPublicacaoPncp: '2024-06-01', dataAberturaProposta: '2024-07-01',
    dataEncerramentoProposta: '2024-08-01',
  },
  {
    id: 2, unidadeId: 2, codigoUnidade: '02002', nomeUnidade: 'Unidade B',
    orgaoRazaoSocial: 'Orgão Beta', orgaoCnpj: '22222222000122',
    anoCompra: 2023, sequencialCompra: 2, numeroCompra: '002',
    modalidadeNome: 'Dispensa', modoDisputaNome: null as unknown as undefined,
    registroDePreco: 'Não',
    dataPublicacaoPncp: '2023-05-15', dataAberturaProposta: '2023-06-15',
    dataEncerramentoProposta: '2023-07-15',
  },
];

const server = setupServer(
  http.get('/api/contratacoes', () => {
    return HttpResponse.json({
      data: mockData,
      total: 2,
      pagina: 1,
      limite: 10,
    });
  }),
  http.get('/api/unidades', () => {
    return HttpResponse.json([
      { id: 1, codigoUnidade: '01001', nomeUnidade: 'Unidade A', orgaoRazaoSocial: 'Orgão Alpha' },
    ]);
  }),
);

beforeAll(() => server.listen({ onUnhandledRequest: 'bypass' }));
afterEach(() => {
  server.resetHandlers();
  cleanup();
});
afterAll(() => server.close());

describe('ContractsList', () => {
  it('renderiza loading skeleton inicialmente', () => {
    server.use(
      http.get('/api/contratacoes', () => {
        return new Promise<HttpResponse>(() => {});
      }),
    );
    const { container } = render(<ContractsList onSelect={vi.fn()} />);
    const skeletons = container.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThanOrEqual(1);
  });

  it('renderiza contratos dos dados mockados', async () => {
    render(<ContractsList onSelect={vi.fn()} />);
    const orgaos = await screen.findAllByText('Orgão Alpha');
    expect(orgaos.length).toBeGreaterThanOrEqual(1);
    const modalidades = screen.getAllByText('Pregão');
    expect(modalidades.length).toBeGreaterThanOrEqual(1);
  });

  it('exibe Nº Compra e Ano nos dados', async () => {
    render(<ContractsList onSelect={vi.fn()} />);
    const numbers = await screen.findAllByText('001');
    expect(numbers.length).toBeGreaterThanOrEqual(1);
    const years = screen.getAllByText('2024');
    expect(years.length).toBeGreaterThanOrEqual(1);
  });

  it('renderiza badge SRP quando registroDePreco é Sim', async () => {
    render(<ContractsList onSelect={vi.fn()} />);
    const badges = await screen.findAllByText('SRP');
    expect(badges.length).toBeGreaterThanOrEqual(1);
  });

  it('exibe inputs dos filtros', async () => {
    render(<ContractsList onSelect={vi.fn()} />);
    expect(screen.getByPlaceholderText(/buscar por código ou nome/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/número/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/publicação início/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/publicação fim/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/encerramento início/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/encerramento fim/i)).toBeInTheDocument();
  });

  it('exibe botões Filtrar e Limpar', async () => {
    render(<ContractsList onSelect={vi.fn()} />);
    expect(screen.getByRole('button', { name: /filtrar/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /limpar/i })).toBeInTheDocument();
  });

  it('exibe cabeçalhos ordenáveis da tabela', async () => {
    render(<ContractsList onSelect={vi.fn()} />);
    const modalidadeHeaders = await screen.findAllByText(/modalidade/i);
    expect(modalidadeHeaders.length).toBeGreaterThanOrEqual(1);
  });

  it('exibe footer de paginação com registros', async () => {
    render(<ContractsList onSelect={vi.fn()} />);
    expect(await screen.findByText(/mostrando 1 a 2 de 2 registros/i)).toBeInTheDocument();
  });

  it('existe select de page size no footer', async () => {
    render(<ContractsList onSelect={vi.fn()} />);
    const pageSize = await screen.findByRole('combobox');
    expect(pageSize).toBeInTheDocument();
  });

  it('exibe checkbox de seleção', async () => {
    render(<ContractsList onSelect={vi.fn()} />);
    const checkboxes = await screen.findAllByRole('checkbox');
    expect(checkboxes.length).toBeGreaterThanOrEqual(1);
  });

  it('chama onSelect ao clicar em uma linha da tabela', async () => {
    const onSelect = vi.fn();
    render(<ContractsList onSelect={onSelect} />);
    const orgaoCells = await screen.findAllByText('Orgão Alpha');
    const tableCell = orgaoCells[0];
    const row = tableCell.closest('tr');
    expect(row).toBeTruthy();
    if (row) await userEvent.click(row);
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 1 }));
  });

  it('exibe estado vazio quando não há dados', async () => {
    server.use(
      http.get('/api/contratacoes', () => {
        return HttpResponse.json({ data: [], total: 0, pagina: 1, limite: 10 });
      }),
    );
    render(<ContractsList onSelect={vi.fn()} />);
    expect(await screen.findByText(/nenhum contrato encontrado/i)).toBeInTheDocument();
  });

  it('exibe "Failed to fetch" quando requisição falha', async () => {
    server.use(
      http.get('/api/contratacoes', () => {
        return HttpResponse.error();
      }),
    );
    render(<ContractsList onSelect={vi.fn()} />);
    expect(await screen.findByText(/failed/i)).toBeInTheDocument();
  });
});
