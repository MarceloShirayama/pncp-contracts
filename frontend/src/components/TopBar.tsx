import { List } from '@phosphor-icons/react';

interface Props {
  onMobileMenuOpen: () => void;
}

export default function TopBar({ onMobileMenuOpen }: Props) {
  return (
    <header className="flex items-center h-12 px-4 bg-surface border-b border-border shrink-0">
      <button
        type="button"
        onClick={onMobileMenuOpen}
        className="md:hidden p-1.5 mr-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-muted transition-colors"
        aria-label="Abrir menu"
      >
        <List size={18} />
      </button>
      <div className="flex-1" />
    </header>
  );
}
