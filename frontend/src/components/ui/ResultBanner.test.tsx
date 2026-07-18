import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import ResultBanner from './ResultBanner';

describe('ResultBanner', () => {
  afterEach(cleanup);

  it('renderiza variante success', () => {
    const { container } = render(<ResultBanner variant="success">Sucesso</ResultBanner>);
    expect(screen.getByText('Sucesso')).toBeInTheDocument();
    expect(container.firstChild).toHaveClass('bg-success-bg');
  });

  it('renderiza variante error', () => {
    const { container } = render(<ResultBanner variant="error">Erro</ResultBanner>);
    expect(screen.getByText('Erro')).toBeInTheDocument();
    expect(container.firstChild).toHaveClass('bg-danger-bg');
  });

  it('renderiza variante info', () => {
    const { container } = render(<ResultBanner variant="info">Info</ResultBanner>);
    expect(screen.getByText('Info')).toBeInTheDocument();
    expect(container.firstChild).toHaveClass('bg-info-bg');
  });

  it('renderiza variante warning', () => {
    const { container } = render(<ResultBanner variant="warning">Aviso</ResultBanner>);
    expect(screen.getByText('Aviso')).toBeInTheDocument();
    expect(container.firstChild).toHaveClass('bg-warning-bg');
  });

  it('aceita className adicional', () => {
    const { container } = render(<ResultBanner variant="success" className="mt-4">test</ResultBanner>);
    expect(container.firstChild).toHaveClass('mt-4');
  });
});
