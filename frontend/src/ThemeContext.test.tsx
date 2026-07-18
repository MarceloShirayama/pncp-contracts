import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { ThemeProvider, useTheme } from './ThemeContext';

afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.classList.remove('light', 'dark');
});

function createMatchMedia(matches: boolean) {
  return (query: string) => ({
    matches,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}

function TestToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <>
      <span data-testid="theme">{theme}</span>
      <button type="button" onClick={toggleTheme}>toggle</button>
    </>
  );
}

describe('ThemeContext', () => {
  it('inicializa com tema light (sem localStorage, sem prefers-color-scheme)', () => {
    window.matchMedia = createMatchMedia(false);
    render(<ThemeProvider><span data-testid="child">ok</span></ThemeProvider>);
    expect(document.documentElement.classList.contains('light')).toBe(true);
  });

  it('inicializa com tema dark via prefers-color-scheme', () => {
    window.matchMedia = createMatchMedia(true);
    render(<ThemeProvider><span>ok</span></ThemeProvider>);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('prefere localStorage sobrescrevendo prefers-color-scheme', () => {
    window.matchMedia = createMatchMedia(true);
    localStorage.setItem('theme', 'light');
    render(<ThemeProvider><span>ok</span></ThemeProvider>);
    expect(document.documentElement.classList.contains('light')).toBe(true);
  });

  it('toggleTheme alterna theme de light para dark', async () => {
    window.matchMedia = createMatchMedia(false);
    const user = userEvent.setup();
    render(<ThemeProvider><TestToggle /></ThemeProvider>);
    expect(screen.getByTestId('theme').textContent).toBe('light');
    await user.click(screen.getByRole('button', { name: 'toggle' }));
    expect(screen.getByTestId('theme').textContent).toBe('dark');
  });

  it('toggleTheme sincroniza document.documentElement.classList', async () => {
    window.matchMedia = createMatchMedia(false);
    const user = userEvent.setup();
    render(<ThemeProvider><TestToggle /></ThemeProvider>);
    expect(document.documentElement.classList.contains('light')).toBe(true);
    await user.click(screen.getByRole('button', { name: 'toggle' }));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.classList.contains('light')).toBe(false);
  });

  it('toggleTheme persiste no localStorage', async () => {
    window.matchMedia = createMatchMedia(false);
    const user = userEvent.setup();
    render(<ThemeProvider><TestToggle /></ThemeProvider>);
    expect(localStorage.getItem('theme')).toBe('light');
    await user.click(screen.getByRole('button', { name: 'toggle' }));
    expect(localStorage.getItem('theme')).toBe('dark');
  });

  it('useTheme lança erro fora do ThemeProvider', () => {
    function Test() {
      useTheme();
      return null;
    }
    expect(() => render(<Test />)).toThrow('useTheme must be used inside ThemeProvider');
  });

  it('renderiza children', () => {
    window.matchMedia = createMatchMedia(false);
    render(<ThemeProvider><p data-testid="child">child content</p></ThemeProvider>);
    expect(screen.getByTestId('child')).toHaveTextContent('child content');
  });
});
