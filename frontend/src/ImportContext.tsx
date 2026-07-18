import { type ReactNode, createContext, useCallback, useContext, useState } from 'react';
import type { FetchContratacoesResult } from './types';

interface ImportContextValue {
  isImporting: boolean;
  progressCurrent: number;
  progressTotal: number;
  result: FetchContratacoesResult | null;
  error: string | null;
  startImport: () => void;
  updateProgress: (current: number, total: number) => void;
  completeImport: (result: FetchContratacoesResult) => void;
  failImport: (error: string) => void;
}

const ImportContext = createContext<ImportContextValue | null>(null);

export function ImportProvider({ children }: { children: ReactNode }) {
  const [isImporting, setIsImporting] = useState(false);
  const [progressCurrent, setProgressCurrent] = useState(0);
  const [progressTotal, setProgressTotal] = useState(0);
  const [result, setResult] = useState<FetchContratacoesResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startImport = useCallback(() => {
    setIsImporting(true);
    setProgressCurrent(0);
    setProgressTotal(0);
    setResult(null);
    setError(null);
  }, []);

  const updateProgress = useCallback((current: number, total: number) => {
    if (total > 0) setProgressTotal(total);
    if (current > 0) setProgressCurrent(current);
  }, []);

  const completeImport = useCallback((r: FetchContratacoesResult) => {
    setResult(r);
    setIsImporting(false);
  }, []);

  const failImport = useCallback((err: string) => {
    setError(err);
    setIsImporting(false);
  }, []);

  return (
    <ImportContext.Provider
      value={{
        isImporting,
        progressCurrent,
        progressTotal,
        result,
        error,
        startImport,
        updateProgress,
        completeImport,
        failImport,
      }}
    >
      {children}
    </ImportContext.Provider>
  );
}

export function useImport(): ImportContextValue {
  const ctx = useContext(ImportContext);
  if (!ctx) throw new Error('useImport must be used within ImportProvider');
  return ctx;
}
