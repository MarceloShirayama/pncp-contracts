import { useEffect, useState } from 'react';
import { getContrato } from '../api';
import ContractsList from '../components/ContractsList';
import ContractDetail from '../components/ContractDetail';
import type { Contrato } from '../types';

interface Props {
  pendingContratoId?: number | null;
  onClearPendingContrato?: () => void;
  onBackFromDetail?: () => void;
  onSelectContrato?: () => void;
}

export default function ContratosPage({ pendingContratoId, onClearPendingContrato, onBackFromDetail, onSelectContrato }: Props) {
  const [selectedContrato, setSelectedContrato] = useState<Contrato | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    if (!pendingContratoId) return;
    setLoadingDetail(true);
    getContrato(pendingContratoId)
      .then((detail) => setSelectedContrato(detail.contrato))
      .catch(() => setSelectedContrato(null))
      .finally(() => {
        setLoadingDetail(false);
        onClearPendingContrato?.();
      });
  }, [pendingContratoId]);

  const handleSelect = (c: Contrato) => {
    onSelectContrato?.();
    setSelectedContrato(c);
  };

  const handleBack = () => {
    setSelectedContrato(null);
    if (onBackFromDetail) onBackFromDetail();
  };

  return (
    <>
      <div className={selectedContrato ? 'hidden' : ''}>
        {loadingDetail ? (
          <div className="flex items-center justify-center py-16">
            <p className="text-sm text-text-muted">Carregando contrato...</p>
          </div>
        ) : (
          <ContractsList onSelect={handleSelect} />
        )}
      </div>
      {selectedContrato && (
        <ContractDetail contrato={selectedContrato} onBack={handleBack} />
      )}
    </>
  );
}
