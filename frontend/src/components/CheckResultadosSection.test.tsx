import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { CheckProvider } from '../CheckContext';
import CheckResultadosSection from './CheckResultadosSection';

function renderWithProvider(ui: React.ReactElement) {
  return render(<CheckProvider>{ui}</CheckProvider>);
}

function completeStream(data: unknown) {
  const encoder = new TextEncoder();
  return new HttpResponse(
    new ReadableStream({
      start(controller) {
        controller.enqueue(
          encoder.encode(
            `event: complete\ndata: ${JSON.stringify(data)}\n\n`,
          ),
        );
        controller.close();
      },
    }),
    { headers: { 'Content-Type': 'text/event-stream' } },
  );
}

const server = setupServer(
  http.post(/\/api\/contratacoes\/check-resultados$/, () => {
    return completeStream({
      totalContratosVerificados: 5,
      totalItensVerificados: 42,
      totalItensAtualizados: 3,
      totalItensMeuCnpj: 1,
      erros: [],
    });
  }),
);

beforeAll(() => server.listen({ onUnhandledRequest: 'bypass' }));
afterEach(() => {
  server.resetHandlers();
  cleanup();
});
afterAll(() => server.close());

describe('CheckResultadosSection', () => {
  it('renderiza botão "Verificar Resultados"', () => {
    renderWithProvider(<CheckResultadosSection />);
    expect(screen.getByRole('button', { name: /verificar resultados/i })).toBeInTheDocument();
  });

  it('mostra "Verificando..." durante execução', async () => {
    let deferredResolve!: (res: HttpResponse) => void;
    server.use(
      http.post(/\/api\/contratacoes\/check-resultados$/, () => {
        return new Promise<HttpResponse>((resolve) => {
          deferredResolve = resolve;
        });
      }),
    );

    const user = userEvent.setup();
    renderWithProvider(<CheckResultadosSection />);
    await user.click(screen.getByRole('button', { name: /verificar resultados/i }));
    expect(await screen.findByRole('button', { name: /verificando/i })).toBeInTheDocument();

    deferredResolve(completeStream({ totalContratosVerificados: 1, totalItensVerificados: 0, totalItensAtualizados: 0, totalItensMeuCnpj: 0, erros: [] }));
  });

  it('exibe resultado com totalContratosVerificados', async () => {
    const user = userEvent.setup();
    renderWithProvider(<CheckResultadosSection />);
    await user.click(screen.getByRole('button', { name: /verificar resultados/i }));
    expect(await screen.findByText(/contratos verificados/i)).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('exibe erro quando falha (Failed to fetch)', async () => {
    server.use(
      http.post(/\/api\/contratacoes\/check-resultados$/, () => {
        return HttpResponse.error();
      }),
    );

    const user = userEvent.setup();
    renderWithProvider(<CheckResultadosSection />);
    await user.click(screen.getByRole('button', { name: /verificar resultados/i }));
    expect(await screen.findByText(/failed/i)).toBeInTheDocument();
  });

  it('exibe botão Cancelar durante verificação', async () => {
    let deferredResolve!: (res: HttpResponse) => void;
    server.use(
      http.post(/\/api\/contratacoes\/check-resultados$/, () => {
        return new Promise<HttpResponse>((resolve) => {
          deferredResolve = resolve;
        });
      }),
    );

    const user = userEvent.setup();
    renderWithProvider(<CheckResultadosSection />);
    await user.click(screen.getByRole('button', { name: /verificar resultados/i }));
    expect(await screen.findByRole('button', { name: /cancelar/i })).toBeInTheDocument();

    deferredResolve(completeStream({ totalContratosVerificados: 0, totalItensVerificados: 0, totalItensAtualizados: 0, totalItensMeuCnpj: 0, erros: [] }));
  });

  it('exibe progresso com contractStart events', async () => {
    const encoder = new TextEncoder();
    server.use(
      http.post(/\/api\/contratacoes\/check-resultados$/, () => {
        return new HttpResponse(
          new ReadableStream({
            start(controller) {
              controller.enqueue(
                encoder.encode(
                  'event: contractStart\ndata: {"ref":"123/2024","current":1,"total":5}\n\nevent: itemProgress\ndata: {"current":10}\n\n',
                ),
              );
              setTimeout(() => {
                controller.enqueue(
                  encoder.encode(
                    'event: complete\ndata: {"totalContratosVerificados":5,"totalItensVerificados":42,"totalItensAtualizados":3,"totalItensMeuCnpj":1,"erros":[]}\n\n',
                  ),
                );
                controller.close();
              }, 100);
            },
          }),
          { headers: { 'Content-Type': 'text/event-stream' } },
        );
      }),
    );

    const user = userEvent.setup();
    renderWithProvider(<CheckResultadosSection />);
    await user.click(screen.getByRole('button', { name: /verificar resultados/i }));
    expect(await screen.findByText(/contrato 1 de 5/i)).toBeInTheDocument();
    expect(screen.getByText(/itens verificados: 10/i)).toBeInTheDocument();
  });
});
