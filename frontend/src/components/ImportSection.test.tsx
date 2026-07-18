import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { ImportProvider } from '../ImportContext';
import ImportSection from './ImportSection';

function renderWithProvider(ui: React.ReactElement) {
  return render(<ImportProvider>{ui}</ImportProvider>);
}

const server = setupServer(
  http.post(/\/api\/contratacoes\/fetch$/, () => {
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(
          encoder.encode(
            'event: complete\ndata: {"totalContratos":10,"paginasProcessadas":2,"totalIgnorados":5,"erros":[]}\n\n',
          ),
        );
        controller.close();
      },
    });
    return new HttpResponse<ReadableStream<Uint8Array>>(stream, {
      headers: { 'Content-Type': 'text/event-stream' },
    });
  }),
);

beforeAll(() => server.listen({ onUnhandledRequest: 'bypass' }));
afterEach(() => {
  server.resetHandlers();
  cleanup();
});
afterAll(() => server.close());

function fillDateInputs(container: HTMLElement) {
  const inputs = container.querySelectorAll('input[type="date"]');
  fireEvent.change(inputs[0], { target: { value: '2024-01-01' } });
  fireEvent.change(inputs[1], { target: { value: '2024-02-01' } });
}

describe('ImportSection', () => {
  it('mostra "Importando..." durante o envio', async () => {
    let resolvePromise!: (res: HttpResponse<ReadableStream<Uint8Array>>) => void;
    server.use(
      http.post(/\/api\/contratacoes\/fetch$/, () => {
        return new Promise<HttpResponse<ReadableStream<Uint8Array>>>((resolve) => {
          resolvePromise = resolve;
        });
      }),
    );

    const user = userEvent.setup();
    const { container } = renderWithProvider(<ImportSection />);
    fillDateInputs(container);

    await user.click(screen.getByRole('button', { name: /importar/i }));

    expect(screen.getByRole('button', { name: /importando/i })).toBeInTheDocument();

    resolvePromise(
      new HttpResponse<ReadableStream<Uint8Array>>(
        new ReadableStream({
          start(controller) {
            const encoder = new TextEncoder();
            controller.enqueue(
              encoder.encode(
                'event: complete\ndata: {"totalContratos":10,"paginasProcessadas":2,"totalIgnorados":5,"erros":[]}\n\n',
              ),
            );
            controller.close();
          },
        }),
        { headers: { 'Content-Type': 'text/event-stream' } },
      ),
    );
  });

  it('exibe resultado com totalContratos e totalIgnorados', async () => {
    const user = userEvent.setup();
    const { container } = renderWithProvider(<ImportSection />);
    fillDateInputs(container);

    await user.click(screen.getByRole('button', { name: /importar/i }));

    expect(await screen.findByText(/Total de contratos/)).toBeInTheDocument();
    expect(screen.getByText(/Contratos ignorados/)).toBeInTheDocument();
  });
});
