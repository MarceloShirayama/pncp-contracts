import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Sidebar from './Sidebar';

const mockUseImport = vi.fn();
const mockUseCheck = vi.fn();

vi.mock('../CheckContext', () => ({ useCheck: () => mockUseCheck() }));
vi.mock('../ImportContext', () => ({ useImport: () => mockUseImport() }));

function defaultImportState() {
  return {
    isImporting: false,
    isCancelling: false,
    contractRef: '',
    contractCurrent: 0,
    contractTotal: 0,
    itemCurrent: 0,
    cancelImport: vi.fn(),
  };
}

function defaultCheckState() {
  return {
    isChecking: false,
    isCancelling: false,
    contractRef: '',
    contractCurrent: 0,
    contractTotal: 0,
    itemCurrent: 0,
    cancelCheck: vi.fn(),
  };
}

const defaultProps = {
  activeTab: 'contratos' as const,
  collapsed: false,
  onToggleCollapse: vi.fn(),
  onTabChange: vi.fn(),
  mobileOpen: false,
  onMobileClose: vi.fn(),
  theme: 'light' as const,
  onToggleTheme: vi.fn(),
};

afterEach(() => {
  cleanup();
});

describe('Sidebar', () => {
  it('renderiza todos os itens de navegação', () => {
    mockUseImport.mockReturnValue(defaultImportState());
    mockUseCheck.mockReturnValue(defaultCheckState());
    render(<Sidebar {...defaultProps} />);
    expect(screen.getByText('Importar')).toBeInTheDocument();
    expect(screen.getByText('Contratos')).toBeInTheDocument();
    expect(screen.getByText('Itens')).toBeInTheDocument();
    expect(screen.getByText('Resultados')).toBeInTheDocument();
    expect(screen.getByText('Exportar')).toBeInTheDocument();
  });

  it('destaca o item ativo com classe sidebar-active', () => {
    mockUseImport.mockReturnValue(defaultImportState());
    mockUseCheck.mockReturnValue(defaultCheckState());
    render(<Sidebar {...defaultProps} activeTab="exportar" />);
    const exportBtn = screen.getByText('Exportar').closest('button');
    expect(exportBtn?.className).toContain('sidebar-active');
  });

  it('chama onToggleCollapse ao clicar no botão recolher', async () => {
    mockUseImport.mockReturnValue(defaultImportState());
    mockUseCheck.mockReturnValue(defaultCheckState());
    const onToggleCollapse = vi.fn();
    const user = userEvent.setup();
    render(<Sidebar {...defaultProps} onToggleCollapse={onToggleCollapse} />);
    await user.click(screen.getByRole('button', { name: /recolher menu/i }));
    expect(onToggleCollapse).toHaveBeenCalledTimes(1);
  });

  it('chama onToggleTheme ao clicar no botão de tema', async () => {
    mockUseImport.mockReturnValue(defaultImportState());
    mockUseCheck.mockReturnValue(defaultCheckState());
    const onToggleTheme = vi.fn();
    const user = userEvent.setup();
    render(<Sidebar {...defaultProps} onToggleTheme={onToggleTheme} theme="light" />);
    await user.click(screen.getByRole('button', { name: /modo escuro/i }));
    expect(onToggleTheme).toHaveBeenCalledTimes(1);
  });

  it('exibe "Modo claro" quando tema é dark', () => {
    mockUseImport.mockReturnValue(defaultImportState());
    mockUseCheck.mockReturnValue(defaultCheckState());
    render(<Sidebar {...defaultProps} theme="dark" />);
    expect(screen.getByText(/modo claro/i)).toBeInTheDocument();
  });

  it('esconde labels dos nav items quando collapsed', () => {
    mockUseImport.mockReturnValue(defaultImportState());
    mockUseCheck.mockReturnValue(defaultCheckState());
    render(<Sidebar {...defaultProps} collapsed />);
    expect(screen.queryByText('Importar')).not.toBeInTheDocument();
    expect(screen.queryByText('Contratos')).not.toBeInTheDocument();
  });

  it('renderiza overlay mobile quando mobileOpen', () => {
    mockUseImport.mockReturnValue(defaultImportState());
    mockUseCheck.mockReturnValue(defaultCheckState());
    render(<Sidebar {...defaultProps} mobileOpen />);
    expect(screen.getByRole('button', { name: /fechar menu/i })).toBeInTheDocument();
  });

  it('chama onMobileClose ao clicar no backdrop', async () => {
    mockUseImport.mockReturnValue(defaultImportState());
    mockUseCheck.mockReturnValue(defaultCheckState());
    const onMobileClose = vi.fn();
    const user = userEvent.setup();
    const { container } = render(<Sidebar {...defaultProps} mobileOpen onMobileClose={onMobileClose} />);
    const backdrop = container.querySelector('.fixed.inset-0 > .absolute');
    expect(backdrop).toBeInTheDocument();
    if (backdrop) {
      await user.click(backdrop);
      expect(onMobileClose).toHaveBeenCalledTimes(1);
    }
  });

  it('exibe seção de importação quando isImporting', () => {
    mockUseImport.mockReturnValue({ ...defaultImportState(), isImporting: true, contractCurrent: 3, contractTotal: 10, itemCurrent: 25 });
    mockUseCheck.mockReturnValue(defaultCheckState());
    render(<Sidebar {...defaultProps} />);
    expect(screen.getByText(/importando/i)).toBeInTheDocument();
    expect(screen.getByText('3/10')).toBeInTheDocument();
  });

  it('exibe seção de verificação quando isChecking', () => {
    mockUseImport.mockReturnValue(defaultImportState());
    mockUseCheck.mockReturnValue({ ...defaultCheckState(), isChecking: true, contractCurrent: 2, contractTotal: 5, itemCurrent: 15 });
    render(<Sidebar {...defaultProps} />);
    expect(screen.getByText(/verificando/i)).toBeInTheDocument();
    expect(screen.getByText('2/5')).toBeInTheDocument();
  });

  it('chama cancelImport ao clicar em Cancelar na seção de import', async () => {
    const cancelImport = vi.fn();
    mockUseImport.mockReturnValue({ ...defaultImportState(), isImporting: true, contractCurrent: 1, contractTotal: 5, itemCurrent: 0, cancelImport });
    mockUseCheck.mockReturnValue(defaultCheckState());
    const user = userEvent.setup();
    render(<Sidebar {...defaultProps} collapsed={false} />);
    await user.click(screen.getByRole('button', { name: /cancelar/i }));
    expect(cancelImport).toHaveBeenCalledTimes(1);
  });

  it('exibe botão de notificações com badge', () => {
    mockUseImport.mockReturnValue(defaultImportState());
    mockUseCheck.mockReturnValue(defaultCheckState());
    render(<Sidebar {...defaultProps} />);
    expect(screen.getByText(/notificações/i)).toBeInTheDocument();
  });
});
