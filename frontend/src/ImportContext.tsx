import { type ReactNode, createContext, useCallback, useContext, useRef, useState } from 'react';
import type { FetchContratacoesResult } from './types';

interface ImportContextValue {
  isImporting: boolean;
  progressCurrent: number;
  progressTotal: number;
  contractRef: string;
  contractCurrent: number;
  contractTotal: number;
  itemCurrent: number;
  result: FetchContratacoesResult | null;
  error: string | null;
  isCancelling: boolean;
  startImport: (abortController: AbortController) => void;
  updateProgress: (event: {
    type: 'total' | 'progress' | 'contractStart' | 'itemProgress';
    total?: number;
    current?: number;
    ref?: string;
  }) => void;
  completeImport: (result: FetchContratacoesResult) => void;
  failImport: (error: string) => void;
  cancelImport: () => void;
}

const ImportContext = createContext<ImportContextValue | null>(null);

export function ImportProvider({ children }: { children: ReactNode }) {
  const [isImporting, setIsImporting] = useState(false);
  const [progressCurrent, setProgressCurrent] = useState(0);
  const [progressTotal, setProgressTotal] = useState(0);
  const [contractRef, setContractRef] = useState('');
  const [contractCurrent, setContractCurrent] = useState(0);
  const [contractTotal, setContractTotal] = useState(0);
  const [itemCurrent, setItemCurrent] = useState(0);
  const [result, setResult] = useState<FetchContratacoesResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const startImport = useCallback((abortController: AbortController) => {
    abortRef.current = abortController;
    setIsImporting(true);
    setIsCancelling(false);
    setProgressCurrent(0);
    setProgressTotal(0);
    setContractRef('');
    setContractCurrent(0);
    setContractTotal(0);
    setItemCurrent(0);
    setResult(null);
    setError(null);
  }, []);

  const updateProgress = useCallback(
    (event: {
      type: 'total' | 'progress' | 'contractStart' | 'itemProgress';
      total?: number;
      current?: number;
      ref?: string;
    }) => {
      if (event.type === 'total' && event.total) {
        setProgressTotal(event.total);
      } else if (event.type === 'progress' && event.current) {
        setProgressCurrent(event.current);
      } else if (event.type === 'contractStart') {
        setContractRef(event.ref ?? '');
        setContractCurrent(event.current ?? 0);
        setContractTotal(event.total ?? 0);
        setItemCurrent(0);
      } else if (event.type === 'itemProgress' && event.current) {
        setItemCurrent(event.current);
      }
    },
    [],
  );

  const completeImport = useCallback((r: FetchContratacoesResult) => {
    setResult(r);
    setIsImporting(false);
    abortRef.current = null;
  }, []);

  const failImport = useCallback((err: string) => {
    setError(err);
    setIsImporting(false);
    abortRef.current = null;
  }, []);

  const cancelImport = useCallback(() => {
    setIsCancelling(true);
    abortRef.current?.abort();
    abortRef.current = null;
    setIsImporting(false);
  }, []);

  return (
    <ImportContext.Provider
      value={{
        isImporting,
        progressCurrent,
        progressTotal,
        contractRef,
        contractCurrent,
        contractTotal,
        itemCurrent,
        result,
        error,
        isCancelling,
        startImport,
        updateProgress,
        completeImport,
        failImport,
        cancelImport,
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
