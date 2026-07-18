import { type ReactNode, createContext, useCallback, useContext, useRef, useState } from 'react';
import type { CheckResultadosResult } from './types';

interface CheckContextValue {
  isChecking: boolean;
  totalContratos: number;
  contractRef: string;
  contractCurrent: number;
  contractTotal: number;
  itemCurrent: number;
  result: CheckResultadosResult | null;
  error: string | null;
  isCancelling: boolean;
  startCheck: (abortController: AbortController) => void;
  updateProgress: (event: {
    type: 'total' | 'contractStart' | 'itemProgress';
    total?: number;
    current?: number;
    ref?: string;
  }) => void;
  completeCheck: (result: CheckResultadosResult) => void;
  failCheck: (error: string) => void;
  cancelCheck: () => void;
}

const CheckContext = createContext<CheckContextValue | null>(null);

export function CheckProvider({ children }: { children: ReactNode }) {
  const [isChecking, setIsChecking] = useState(false);
  const [totalContratos, setTotalContratos] = useState(0);
  const [contractRef, setContractRef] = useState('');
  const [contractCurrent, setContractCurrent] = useState(0);
  const [contractTotal, setContractTotal] = useState(0);
  const [itemCurrent, setItemCurrent] = useState(0);
  const [result, setResult] = useState<CheckResultadosResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const startCheck = useCallback((abortController: AbortController) => {
    abortRef.current = abortController;
    setIsChecking(true);
    setIsCancelling(false);
    setTotalContratos(0);
    setContractRef('');
    setContractCurrent(0);
    setContractTotal(0);
    setItemCurrent(0);
    setResult(null);
    setError(null);
  }, []);

  const updateProgress = useCallback(
    (event: {
      type: 'total' | 'contractStart' | 'itemProgress';
      total?: number;
      current?: number;
      ref?: string;
    }) => {
      if (event.type === 'total' && event.total) {
        setTotalContratos(event.total);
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

  const completeCheck = useCallback((r: CheckResultadosResult) => {
    setResult(r);
    setIsChecking(false);
    abortRef.current = null;
  }, []);

  const failCheck = useCallback((err: string) => {
    setError(err);
    setIsChecking(false);
    abortRef.current = null;
  }, []);

  const cancelCheck = useCallback(() => {
    setIsCancelling(true);
    abortRef.current?.abort();
    abortRef.current = null;
    setIsChecking(false);
  }, []);

  return (
    <CheckContext.Provider
      value={{
        isChecking,
        totalContratos,
        contractRef,
        contractCurrent,
        contractTotal,
        itemCurrent,
        result,
        error,
        isCancelling,
        startCheck,
        updateProgress,
        completeCheck,
        failCheck,
        cancelCheck,
      }}
    >
      {children}
    </CheckContext.Provider>
  );
}

export function useCheck(): CheckContextValue {
  const ctx = useContext(CheckContext);
  if (!ctx) throw new Error('useCheck must be used within CheckProvider');
  return ctx;
}