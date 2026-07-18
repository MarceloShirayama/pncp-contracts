import { Archive, Bell, Clipboard, FileArrowDown, List, ListDashes, MagnifyingGlass, Moon, Sun, X } from '@phosphor-icons/react';
import { useCheck } from '../CheckContext';
import { useImport } from '../ImportContext';

type Tab = 'importar' | 'contratos' | 'verificar' | 'exportar' | 'itens';

interface Props {
  activeTab: Tab;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onTabChange: (tab: Tab) => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const NAV_ITEMS: { key: Tab; label: string; icon: typeof List }[] = [
  { key: 'importar', label: 'Importar', icon: Archive },
  { key: 'contratos', label: 'Contratos', icon: Clipboard },
  { key: 'itens', label: 'Itens', icon: ListDashes },
  { key: 'verificar', label: 'Resultados', icon: MagnifyingGlass },
  { key: 'exportar', label: 'Exportar', icon: FileArrowDown },
];

export default function Sidebar({
  activeTab,
  collapsed,
  onToggleCollapse,
  onTabChange,
  mobileOpen,
  onMobileClose,
  theme,
  onToggleTheme,
}: Props) {
  const {
    isImporting,
    isCancelling: importCancelling,
    contractRef: importRef,
    contractCurrent: importCurrent,
    contractTotal: importTotal,
    itemCurrent: importItemCurrent,
    cancelImport,
  } = useImport();
  const importPercent = importTotal > 0 ? Math.round((importCurrent / importTotal) * 100) : 0;

  const {
    isChecking,
    isCancelling: checkCancelling,
    contractRef: checkRef,
    contractCurrent: checkCurrent,
    contractTotal: checkTotal,
    itemCurrent: checkItemCurrent,
    cancelCheck,
  } = useCheck();
  const checkPercent = checkTotal > 0 ? Math.round((checkCurrent / checkTotal) * 100) : 0;

  const sidebarContent = (
    <div className={`flex flex-col h-full ${collapsed ? 'w-14' : 'w-56'} transition-all duration-200`}>
      <div
        className={`flex items-center h-20 border-b border-border px-3 ${collapsed ? 'justify-center' : 'justify-between'}`}
      >
        {!collapsed && (
          <div className="dark:bg-white dark:rounded-lg dark:p-1 dark:flex dark:items-center">
            <img src="/logo-empresa.svg" alt="Logo" className="h-14 w-auto" />
          </div>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-muted transition-colors"
          aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
        >
          <List size={18} />
        </button>
      </div>

      <nav className="flex-1 py-2 space-y-0.5 px-2">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                onTabChange(item.key);
                onMobileClose();
              }}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-sidebar-active-bg text-sidebar-active border-l-[3px] border-sidebar-active rounded-l-none'
                  : 'text-text-muted hover:text-text-primary hover:bg-surface-muted border-l-[3px] border-transparent rounded-l-none'
              } ${collapsed ? 'justify-center px-0 border-l-0 rounded-lg' : ''}`}
            >
              <item.icon size={20} weight={isActive ? 'fill' : 'regular'} />
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Import progress */}
      {isImporting && (
        <div
          className={`border-t border-border py-2 px-2 ${collapsed ? 'flex flex-col items-center gap-2' : 'space-y-2'}`}
        >
          {collapsed ? (
            <button
              type="button"
              onClick={cancelImport}
              disabled={importCancelling}
              className="w-8 h-8 flex items-center justify-center"
              title={`Importando ${importCurrent} de ${importTotal} contratos — Item ${importItemCurrent} — Clique para cancelar`}
            >
              {importCancelling ? (
                <span className="text-xs text-text-muted">...</span>
              ) : (
                <svg className="animate-spin h-4 w-4 text-danger" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              )}
            </button>
          ) : (
            <>
              <div className="flex items-center gap-2 px-2.5">
                <svg
                  className="animate-spin h-3.5 w-3.5 shrink-0 text-accent"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <span className="text-xs font-medium text-text-primary">Importando...</span>
              </div>

              <div className="px-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-text-muted">Contratos</span>
                  <span className="text-text-primary font-medium">
                    {importCurrent}/{importTotal}
                  </span>
                </div>
                <div className="w-full bg-info/20 rounded-full h-1.5">
                  <div
                    className="bg-accent h-1.5 rounded-full transition-all"
                    style={{ width: `${importPercent}%` }}
                  />
                </div>
              </div>

              <div className="px-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-text-muted">Itens</span>
                  <span className="text-text-primary font-medium">{importItemCurrent}</span>
                </div>
                <div className="w-full bg-info/20 rounded-full h-1.5">
                  <div
                    className="bg-accent/60 h-1.5 rounded-full transition-all"
                    style={{ width: `${Math.min(importItemCurrent, 100)}%` }}
                  />
                </div>
              </div>

              {importRef && (
                <div className="px-2.5">
                  <p className="text-[10px] text-text-muted truncate" title={importRef}>
                    {importRef}
                  </p>
                </div>
              )}

              <div className="px-2.5 pt-0.5">
                <button
                  type="button"
                  onClick={cancelImport}
                  disabled={importCancelling}
                  className="w-full border border-danger/40 text-danger text-[11px] font-medium px-2 py-1 rounded-md hover:bg-danger/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  {importCancelling ? 'Cancelando...' : 'Cancelar'}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Check progress */}
      {isChecking && (
        <div
          className={`border-t border-border py-2 px-2 ${collapsed ? 'flex flex-col items-center gap-2' : 'space-y-2'}`}
        >
          {collapsed ? (
            <button
              type="button"
              onClick={cancelCheck}
              disabled={checkCancelling}
              className="w-8 h-8 flex items-center justify-center"
              title={`Verificando ${checkCurrent} de ${checkTotal} contratos — Item ${checkItemCurrent} — Clique para cancelar`}
            >
              {checkCancelling ? (
                <span className="text-xs text-text-muted">...</span>
              ) : (
                <svg className="animate-spin h-4 w-4 text-warning" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              )}
            </button>
          ) : (
            <>
              <div className="flex items-center gap-2 px-2.5">
                <svg
                  className="animate-spin h-3.5 w-3.5 shrink-0 text-warning"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <span className="text-xs font-medium text-text-primary">Verificando...</span>
              </div>

              <div className="px-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-text-muted">Contratos</span>
                  <span className="text-text-primary font-medium">
                    {checkCurrent}/{checkTotal}
                  </span>
                </div>
                <div className="w-full bg-info/20 rounded-full h-1.5">
                  <div
                    className="bg-warning h-1.5 rounded-full transition-all"
                    style={{ width: `${checkPercent}%` }}
                  />
                </div>
              </div>

              <div className="px-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-text-muted">Itens</span>
                  <span className="text-text-primary font-medium">{checkItemCurrent}</span>
                </div>
                <div className="w-full bg-info/20 rounded-full h-1.5">
                  <div
                    className="bg-warning/60 h-1.5 rounded-full transition-all"
                    style={{ width: `${Math.min(checkItemCurrent, 100)}%` }}
                  />
                </div>
              </div>

              {checkRef && (
                <div className="px-2.5">
                  <p className="text-[10px] text-text-muted truncate" title={checkRef}>
                    {checkRef}
                  </p>
                </div>
              )}

              <div className="px-2.5 pt-0.5">
                <button
                  type="button"
                  onClick={cancelCheck}
                  disabled={checkCancelling}
                  className="w-full border border-danger/40 text-danger text-[11px] font-medium px-2 py-1 rounded-md hover:bg-danger/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  {checkCancelling ? 'Cancelando...' : 'Cancelar'}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Bottom actions */}
      <div
        className={`border-t border-border py-2 px-2 ${collapsed ? 'flex flex-col items-center gap-1' : 'space-y-0.5'}`}
      >
        <button
          type="button"
          onClick={onToggleTheme}
          title={collapsed ? (theme === 'dark' ? 'Modo claro' : 'Modo escuro') : undefined}
          className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm font-medium text-text-muted hover:text-text-primary hover:bg-surface-muted transition-colors ${
            collapsed ? 'justify-center px-0' : ''
          }`}
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          {!collapsed && <span>{theme === 'dark' ? 'Modo claro' : 'Modo escuro'}</span>}
        </button>
        <button
          type="button"
          title={collapsed ? 'Notificações' : undefined}
          className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm font-medium text-text-muted hover:text-text-primary hover:bg-surface-muted transition-colors relative ${
            collapsed ? 'justify-center px-0' : ''
          }`}
        >
          <Bell size={20} />
          {!collapsed && <span>Notificações</span>}
          <span className={`${collapsed ? 'absolute top-1 right-1' : ''} w-2 h-2 bg-danger rounded-full`} />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col bg-surface border-r border-border h-screen sticky top-0 shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40" onClick={onMobileClose} />
          <aside className="relative bg-surface h-full w-64 shadow-xl">
            <div className="flex items-center justify-end h-20 px-3 border-b border-border">
              <button
                type="button"
                onClick={onMobileClose}
                className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-muted transition-colors"
                aria-label="Fechar menu"
              >
                <X size={18} />
              </button>
            </div>
            <div className="px-2 py-2">
              <div className="dark:bg-white dark:rounded-lg dark:p-1 dark:inline-flex dark:items-center">
                <img src="/logo-empresa.svg" alt="Logo" className="block px-3 py-2 h-14 w-auto" />
              </div>
            </div>
            <nav className="space-y-0.5 px-2">
              {NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      onTabChange(item.key);
                      onMobileClose();
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-sidebar-active-bg text-sidebar-active'
                        : 'text-text-muted hover:text-text-primary hover:bg-surface-muted'
                    }`}
                  >
                    <item.icon size={20} weight={isActive ? 'fill' : 'regular'} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}
