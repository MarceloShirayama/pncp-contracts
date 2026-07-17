import { List, Bell, Sun, Moon } from '@phosphor-icons/react';

interface Props {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onMobileMenuOpen: () => void;
}

export default function TopBar({ theme, onToggleTheme, onMobileMenuOpen }: Props) {
  return (
    <header className="flex items-center h-12 px-4 bg-surface border-b border-border shrink-0">
      {/* Mobile hamburger */}
      <button
        type="button"
        onClick={onMobileMenuOpen}
        className="md:hidden p-1.5 mr-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-muted transition-colors"
        aria-label="Abrir menu"
      >
        <List size={18} />
      </button>

      {/* Logo - desktop */}
      <span className="hidden md:block text-sm font-bold text-text-primary tracking-tight">primo</span>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Actions */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onToggleTheme}
          className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-muted transition-colors"
          aria-label={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button
          type="button"
          className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-muted transition-colors relative"
          aria-label="Notificações"
        >
          <Bell size={18} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-danger rounded-full" />
        </button>

        <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center text-xs font-semibold text-accent ml-1">
          P
        </div>
      </div>
    </header>
  );
}
