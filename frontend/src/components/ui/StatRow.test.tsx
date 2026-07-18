import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import StatRow from './StatRow';

describe('StatRow', () => {
  afterEach(cleanup);

  it('renderiza label e value como string', () => {
    render(<StatRow label="Contratos" value="42" />);
    expect(screen.getByText(/Contratos/)).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
  });

  it('renderiza value como ReactNode (número)', () => {
    render(<StatRow label="Itens" value={99} />);
    expect(screen.getByText(/Itens/)).toBeInTheDocument();
    expect(screen.getByText('99')).toBeInTheDocument();
  });
});
