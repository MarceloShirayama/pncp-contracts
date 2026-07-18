import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import SectionCard from './SectionCard';

describe('SectionCard', () => {
  afterEach(cleanup);

  it('renderiza children', () => {
    render(<SectionCard><p data-testid="child">conteúdo</p></SectionCard>);
    expect(screen.getByTestId('child')).toHaveTextContent('conteúdo');
  });

  it('aceita className adicional', () => {
    const { container } = render(<SectionCard className="extra-classe">child</SectionCard>);
    const el = container.firstChild as HTMLElement;
    expect(el.classList.contains('extra-classe')).toBe(true);
    expect(el.classList.contains('bg-surface')).toBe(true);
  });
});
