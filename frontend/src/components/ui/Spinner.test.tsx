import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import Spinner from './Spinner';

describe('Spinner', () => {
  afterEach(cleanup);

  it('renderiza svg com animate-spin', () => {
    const { container } = render(<Spinner />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg?.classList.contains('animate-spin')).toBe(true);
  });

  it('tem aria-hidden="true"', () => {
    const { container } = render(<Spinner />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('aceita className adicional', () => {
    const { container } = render(<Spinner className="h-6 w-6" />);
    const svg = container.querySelector('svg');
    expect(svg?.classList.contains('h-6')).toBe(true);
    expect(svg?.classList.contains('w-6')).toBe(true);
  });
});
