import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import ExportSection from './ExportSection';

const server = setupServer(
  http.get('/api/contratacoes/export', () => {
    return HttpResponse.error();
  }),
);

beforeAll(() => server.listen({ onUnhandledRequest: 'bypass' }));
afterEach(() => {
  server.resetHandlers();
  cleanup();
});
afterAll(() => server.close());

describe('ExportSection', () => {
  it('renderiza dropdown de modalidade com valores corretos', () => {
    render(<ExportSection />);
    const select = screen.getByLabelText(/modalidade/i) as HTMLSelectElement;
    const options = Array.from(select.options).map((o) => ({ value: o.value, text: o.text }));

    expect(options).toEqual([
      { value: '', text: 'Todas' },
      { value: 'Pregão', text: 'Pregão' },
      { value: 'Dispensa', text: 'Dispensa' },
    ]);
  });

  it('renderiza inputs de data', () => {
    render(<ExportSection />);
    expect(screen.getByLabelText(/encerramento início/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/encerramento fim/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/publicação início/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/publicação fim/i)).toBeInTheDocument();
  });

  it('exibe loading durante export e erro quando falha', async () => {
    let deferredResolve!: (value: HttpResponse<null>) => void;
    server.use(
      http.get('/api/contratacoes/export', () => {
        return new Promise<HttpResponse<null>>((resolve) => {
          deferredResolve = resolve;
        });
      }),
    );

    const user = userEvent.setup();
    render(<ExportSection />);

    await user.click(screen.getByRole('button', { name: /exportar xlsx/i }));

    expect(await screen.findByText(/gerando arquivo/i)).toBeInTheDocument();

    deferredResolve(new HttpResponse(null, { status: 500 }));

    expect(await screen.findByText(/erro ao exportar/i)).toBeInTheDocument();
  });
});
